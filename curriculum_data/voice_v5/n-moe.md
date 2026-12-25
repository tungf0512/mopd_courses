@lesson n-moe | N3 | Mixture of Experts thực hành: fine-grained, shared expert và cài đặt từ đầu
@sig meaning.p.h3.p.ul.mathdeep.anim.conceptlab.h3.ul.h3.ol.viz.warn.gpulab.summary.reflist.h3.p.p.p.h3.p.p.h3.p.p.quiz
@title
Mixture of Experts thực hành: expert nhỏ, expert chung và tự cài từ đầu
@short
MoE: thiết kế và cài đặt
@lede
Một mô hình có thể chứa hàng trăm chuyên gia mà mỗi token chỉ gặp vài người. Nên chia chuyên gia nhỏ tới đâu, ai giữ kiến thức chung, và làm sao để không ai bị quá tải? Ta sẽ trả lời rồi tự cài một lớp MoE chạy được trên GPU.
@studio
- Một bạn nói: "MoE chỉ kích hoạt vài expert nên nhẹ, chạy được trên GPU nhỏ." Phần nào của câu này đúng, phần nào sai? Hãy dùng ví dụ 32 expert chọn 4 để giải thích.
- Viết lại công thức của lớp MoE có expert dùng chung. Sau đó tự tính ví dụ hai expert với trọng số $0{,}6$ và $0{,}2$, một lần giữ nguyên và một lần chuẩn hóa lại. Vì sao hai kết quả khác nhau?
- Đang huấn luyện, loss cân bằng tải báo $0{,}94$ nhưng một GPU luôn chạy chậm hơn hẳn. Bạn sẽ in ra những số nào để tìm nguyên nhân, và kết quả nào sẽ khiến bạn bỏ giả thuyết "router lệch tải"?
@body

[[0 meaning]]
.why B5 và nhóm bài MX đã cho bạn từng mảnh của MoE: router, loss phụ, sức chứa, chi phí. Ở đây ta ráp các mảnh ấy thành một lớp chạy được, theo cách các mô hình hiện đại thiết kế: chia expert nhỏ hơn, thêm expert dùng chung, giữ router ổn định, rồi gửi token đi, tính và gom kết quả về.
.learn
- Giải thích vì sao DeepSeekMoE chia nhỏ expert và thêm expert dùng chung.
- Nắm ba chi tiết giữ router ổn định: tính ở fp32, z-loss và giới hạn tải mỗi expert.
- Tự cài một lớp MoE và thấy loss cân bằng tải làm được gì, không làm được gì.
.pre B5 về ý tưởng MoE, MX3 về sức chứa và loss phụ; P3 về tăng tốc trong PyTorch.
.next S4 chia expert ra nhiều GPU. U2 và U3 về RL trên MoE, chương 5 về cách xử lý những token mà hai máy cho xác suất quá khác nhau.
[[/]]

Ôn nhanh bài [B5](lesson:b-moe): MoE thay khối MLP bằng nhiều mạng nhỏ gọi là **expert**. Với mỗi token, một **router** chọn ra vài expert để hỏi, và một loss phụ nhắc router chia việc cho đều. Trước khi viết mã, ta phải chốt hai lựa chọn mà các mô hình lớn từ năm 2024 như DeepSeek-V2, DeepSeek-V3 và Qwen3-MoE đã cân nhắc lại: mỗi expert nên to cỡ nào, và phần kiến thức ai cũng cần thì để ở đâu.

## N3.1 | Chia expert nhỏ hơn, và để riêng một expert dùng chung

Trở lại bệnh viện ở B5, nhưng lần này chỉ có vài bác sĩ. Người nào cũng phải khám đủ loại bệnh, và ai cũng phải học lại những kiến thức cơ bản như nhau. **DeepSeekMoE** (Dai và cộng sự, 2024) chỉ ra đúng hai vấn đề ấy trong MoE kiểu cũ: có ít expert nên mỗi expert phải ôm quá nhiều thứ, và nhiều expert cùng học trùng phần kiến thức chung. Mỗi vấn đề có một cách chữa:

- **Chia nhỏ expert (fine-grained).** Tách mỗi expert thành nhiều expert nhỏ hơn và cho mỗi token gặp nhiều expert hơn. Tổng khối lượng tính toán giữ nguyên, còn số cách ghép đội thì tăng vọt. Đây là phép đếm ở MX4: chọn 2 trong 16 expert chỉ có 120 tổ hợp, chọn 8 trong 64 expert có khoảng $4{,}4$ tỉ. Mỗi token nhờ vậy có thể có một đội sát với nhu cầu hơn.
- **Expert dùng chung (shared).** Một vài expert luôn chạy cho **mọi** token và giữ phần kiến thức phổ biến. Các expert còn lại được giải phóng để đi sâu vào chuyên môn của mình.

[[5 mathdeep]]
% công thức (giữ nguyên): y=\sum_{j=1}^{S}E^{\text{shared}}_j(x)\;+\;\sum_{i\in\operatorname{TopK}(g(x))}\tilde{g}_i(x)\,E_i(x),\qquad \tilde{g}_i=\dfrac{g_i}{\sum_{j\in\operatorname{TopK}}g_j}
.name Lớp MoE có expert dùng chung
.read
- E^{\text{shared}}_j :: Các expert dùng chung, có $S$ cái. Token nào cũng đi qua.
- g(x)=\operatorname{softmax}(W_rx) :: Xác suất router gán cho từng expert còn lại.
- \tilde{g}_i :: Trọng số sau khi chia lại trong nhóm $k$ expert được chọn, để tổng của chúng bằng 1.
.whole Đầu ra gồm hai phần cộng lại: phần kiến thức chung ai cũng nhận, và phần của $k$ expert được chọn riêng cho token này, pha trộn theo trọng số.
.intuition Trong bệnh viện của ta, mọi bệnh nhân đều gặp bác sĩ đa khoa. Sau đó, tùy triệu chứng, họ gặp thêm vài chuyên gia, và ý kiến của mỗi chuyên gia nặng nhẹ khác nhau.
.origin Cả hai ý tưởng đến từ DeepSeekMoE. DeepSeek-V3 dùng 1 expert chung và 256 expert được định tuyến, mỗi token kích hoạt 8 expert trong số đó.
[[/]]

[[6 anim]]
% scene=route id=anim-n-moe-1
.lens So hai router: một cái chia khá đều, một cái dồn token vào một chỗ. Khi bị dồn, những expert còn lại học được gì?
[[/]]

[[7 conceptlab]]
% model=routing id=n-moe-lab-1
.lens Đổi tỉ lệ các loại dữ liệu và trọng số định tuyến. So ba cách: trộn mọi chuyên gia, chọn hẳn một người, và cách lý tưởng khi biết trước ai giỏi phần nào.
[[/]]

## N3.2 | Giữ cho router khỏi chao đảo

Càng nhiều expert nhỏ thì càng nhiều điểm số nằm sát nhau. Router chỉ là một ma trận nhỏ, nhưng như bạn thấy ở MX5, một sai số bé xíu cũng đủ đổi người được chọn, và cả đường tính phía sau đổi theo. Ba chi tiết sau giúp nó bớt chao đảo:

- **Tính router ở fp32.** Phần còn lại của mạng có thể chạy ở độ chính xác thấp hơn, riêng softmax của router nên tính ở độ chính xác cao để giảm những lần đổi ý vì làm tròn.
- **Router z-loss** (ST-MoE, Zoph và cộng sự, 2022). Loss phụ này phạt bình phương log-sum-exp của các logit router, tức log của mẫu số trong softmax. Mẫu số ấy phình ra khi logit lớn lên, nên phạt nó là kìm logit lại. Logit phình to là một nguồn bất ổn thường gặp khi huấn luyện MoE.
- **Capacity factor**, hệ số sức chứa ở MX3. Mỗi expert chỉ nhận tối đa khoảng $C=\text{cf}\times\frac{\text{số token}\times k}{E}$ token, với $E$ là số expert. Phân số là phần chia đều, $\text{cf}$ là chỗ dự phòng. Token vượt quá sẽ bị "bỏ", chỉ đi qua kết nối tắt. Các cài đặt kiểu *dropless* như MegaBlocks (Gale và cộng sự, 2022) tránh việc bỏ token bằng phép nhân ma trận theo khối thưa.

## N3.3 | Gửi đi, tính, gom lại

Công thức ở N3.1 nói về một token. Trên GPU thì hàng nghìn token tới cùng lúc, mỗi token muốn đi một hướng. Nếu xử lý từng token một, GPU gần như không có việc để làm song song. Mẹo là gom những token muốn gặp cùng một expert lại với nhau:

1. **Dispatch (gửi đi):** lập danh sách các cặp (token, expert được chọn) rồi sắp xếp theo expert, để token của cùng một expert nằm liền nhau.
2. **Compute (tính):** mỗi expert nhân ma trận trên nhóm token của mình. Hệ thống thật dùng *grouped GEMM*, một kernel tính cho mọi expert cùng lúc, thay cho vòng lặp Python.
3. **Combine (gom lại):** nhân đầu ra với trọng số của router rồi cộng về đúng vị trí token ban đầu.
4. **Nhiều GPU:** khi các expert nằm trên nhiều GPU khác nhau (bài S4), bước gửi đi và gom lại trở thành hai lần giao tiếp **all-to-all**, GPU nào cũng gửi cho mọi GPU khác. MX4 tính riêng một lượt gửi cho 4.096 token đã là $0{,}27$ GB, nên MoE rất cần đường truyền nhanh như NVLink.

Thử với ba token: $t_0$ chọn $E_1$, $t_1$ chọn $E_0$, $t_2$ chọn $E_1$. Sắp theo expert, hàng thành $t_1\mid t_0,t_2$. $E_0$ nhân một khối một dòng, $E_1$ nhân một khối hai dòng, tức hai phép nhân ma trận thay cho ba. Kết quả lúc này nằm theo thứ tự $t_1,t_0,t_2$, nên phải nhớ dòng nào vốn của token nào để cộng về đúng chỗ. Quên bước ấy, mã vẫn chạy, chỉ là token này nhận nhầm kết quả của token kia.

[[12 viz]]
% id=moe
[[/]]

:::warn MoE tiết kiệm phép tính, không tiết kiệm bộ nhớ
Mỗi token chỉ dùng vài expert, nhưng **mọi** expert vẫn phải nằm sẵn trong GPU vì chưa biết token sau sẽ cần ai. Khi suy luận với batch nhỏ, mỗi expert chỉ nhận vài token nên GPU chạy kém hiệu quả: khối ma trận quá mỏng, mà trọng số thì vẫn phải đọc trọn.
:::

[[14 gpulab]]
.goal Cài một lớp MoE có expert dùng chung, chọn top-$k$, loss cân bằng tải và z-loss. Đo tốc độ so với hai MLP dense: một cái có cùng số tham số **kích hoạt**, một cái có cùng **tổng** tham số. Sau đó huấn luyện ngắn, có và không có loss cân bằng tải.
.expect Tổng tham số của MoE lớn gấp nhiều lần phần kích hoạt. Lớp MoE tự viết thường chậm hơn MLP cùng số tham số kích hoạt vì có vòng lặp Python, nhưng gần bằng hoặc nhanh hơn MLP cùng tổng tham số. Khi bật loss phụ, chỉ số lệch tải giảm và `aux` tiến về gần 1.
.map
- N3.1 · Shared expert :: `self.shared` là một MLP nhỏ mà mọi token đều đi qua. 32 expert còn lại được xếp gọn trong hai tensor `w1` và `w2`, chiều đầu tiên là số expert.
- N3.1 · Chuẩn hoá lại :: `topv / topv.sum()` chính là $\tilde{g}_i$ trong công thức: trọng số của $k$ expert được chọn cộng lại bằng 1.
- N3.2 · Ổn định router :: Logit của router được đổi sang fp32 trước softmax. Biến `z` là router z-loss, tức trung bình của bình phương log-sum-exp.
- N3.3 · Dispatch–compute–combine :: `argsort` gom token theo expert, vòng lặp tính cho từng expert, `index_add_` cộng kết quả về đúng chỗ. Vòng lặp Python và lệnh `.tolist()` buộc GPU dừng lại chờ, nên hệ thống thật mới cần grouped GEMM.
- Bài B5 · Cân bằng tải :: `aux` tính $E\sum_i f_iP_i$, bằng 1 khi chia đều. Phần huấn luyện so hệ số 0 với hệ số $0{,}01$: không có loss phụ thì expert bận nhất thường nhận nhiều lần mức trung bình.
[[/]]

[[15 summary]]
.items
- Chia nhỏ expert cho nhiều cách ghép đội hơn với cùng khối lượng tính toán. Expert dùng chung giữ phần kiến thức ai cũng cần.
- Router nên tính ở fp32 và có z-loss. Capacity factor giới hạn số token mỗi expert phải nhận.
- Cài đặt gồm ba bước: gửi token đi theo expert, tính theo nhóm, gom kết quả về. Chia ra nhiều GPU thì cần giao tiếp all-to-all.
- MoE đổi bộ nhớ lấy phép tính, và làm RL khó ổn định hơn.
[[/]]

[[16 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## N3.4 | Đọc số liệu của một lớp MoE sao cho khỏi nhầm

Chạy lab xong bạn có một loạt con số, và hai con số trong đó rất dễ đọc nhầm. Con số thứ nhất là tốc độ. Lab có 32 expert, mỗi token chọn 4, cộng một expert dùng chung cùng kích thước. Vậy mỗi token đi qua 5 phần MLP, trong khi GPU phải giữ 33 phần. Bạn có thể muốn kết luận ngay rằng MoE nhanh hơn $33/5$ lần so với MLP cùng tổng tham số. Số phép nhân thì đúng là ít hơn chừng ấy, nhưng thời gian thật còn gồm việc sắp xếp token, gom, trả và giao tiếp. Nó cũng phụ thuộc mỗi expert nhận bao nhiêu token và kernel viết tốt tới đâu, nên muốn biết thì phải bấm giờ.

Con số thứ hai là `aux`, tức $E\sum_i f_iP_i$ ở B5: $f_i$ là tỉ lệ token expert $i$ thực nhận, $P_i$ là xác suất trung bình router dành cho nó. Chia đều thì nó bằng 1, nên ta hay nghĩ cứ gần 1 là ổn. Hãy thử một phản ví dụ với 2 expert và 10 token. Chín token có xác suất $(0{,}51;\,0{,}49)$, một token có $(0{,}01;\,0{,}99)$. Mỗi token chọn expert có xác suất cao nhất, nên $f=(0{,}9;\,0{,}1)$. Xác suất trung bình thì gần như chia đôi, vì chín token đầu chỉ thiên về expert đầu một chút xíu: $P_1=(9\times0{,}51+0{,}01)/10=0{,}46$ và $P_2=0{,}54$. Kết quả:

$$2\sum_i f_iP_i=2\,(0{,}9\times0{,}46+0{,}1\times0{,}54)=0{,}936$$

Một expert ôm 90% số token mà loss còn thấp hơn mức chia đều. `aux` thấp vì tích $f_iP_i$ chỉ lớn khi cả hai cùng lớn ở một expert, còn ở đây expert đông khách lại không phải expert có $P$ cao. Vì vậy hãy in kèm tỉ lệ giữa expert bận nhất và mức trung bình, số expert không nhận token nào, và phân bố tải qua nhiều batch. Rồi nhìn cả loss của nhiệm vụ chính, vì ép chia đều quá tay có thể làm hại chất lượng. Báo cáo [DeepSeek-V3](https://arxiv.org/html/2412.19437v2) là một nguồn tốt để xem một hệ thống lớn xử lý chuyện này ra sao.

## N3.5 | Theo chân bốn token qua một lớp MoE

Tải lệch thì có token bị bỏ, và `aux` không kể cho bạn chuyện đó. Ta thu nhỏ mọi thứ còn bốn token và hai expert để thấy rõ. Router chọn lần lượt $E_0,E_0,E_0,E_1$, và mỗi expert chỉ nhận tối đa 2 token. Tổng cộng có 4 chỗ cho 4 token, tưởng là vừa đủ. Nhưng $E_0$ chỉ giữ hai token đầu, token thứ ba bị bỏ, trong khi $E_1$ còn trống một chỗ. Giới hạn đặt ở từng expert chứ không ở tổng.

Token bị bỏ thì nhận được gì? Điều đó tùy thiết kế, nên phải ghi rõ: có thể nó chỉ còn phần của expert dùng chung và kết nối tắt. Cách dropless giữ lại cả ba token ở $E_0$, đổi lại cả lớp phải chờ expert đông khách nhất làm xong.

Một chi tiết nữa hay gây lệch giữa hai bản cài là trọng số. Giả sử một token chọn hai expert với xác suất $0{,}6$ và $0{,}2$, đầu ra của chúng là $2$ và $10$. Giữ nguyên trọng số thì được $0{,}6\times2+0{,}2\times10=3{,}2$. Chuẩn hóa lại, tức chia cho tổng $0{,}8$, trọng số thành $0{,}75$ và $0{,}25$, kết quả là $0{,}75\times2+0{,}25\times10=4$. Cả hai cách đều hợp lệ, miễn là lúc huấn luyện và lúc sinh dùng cùng một cách. Trước khi so hai hệ thống, hãy lưu trọng số trước và sau khi chọn, cách xử lý khi điểm bằng nhau, tỉ lệ token bị bỏ, và số token gửi tới mỗi expert.

Phép chia cho $0{,}8$ ấy vẫn là "gạch bỏ rồi chia lại" của xác suất có điều kiện ở [PB1](lesson:pb-events), và cũng là cách [SD3](lesson:sd-transforms) cắt top-k trên các token. Con số $0{,}75$ lớn hơn $0{,}6$ chỉ vì đối thủ đã bị loại, router không hề tin expert ấy hơn trước.

## N3.6 | Chép lại lựa chọn của router đã đủ chưa?

[MX5](lesson:moe-rl-replay) cho hai máy đi chung một đường bằng router replay: ghi lại expert đã chọn lúc sinh, rồi bắt lúc huấn luyện dùng đúng những expert ấy. Giờ bạn đã tự cài một lớp MoE, thử nhìn vào từng dòng mã và hỏi: chép danh sách expert xong, còn chỗ nào hai máy vẫn ra số khác nhau?

Còn khá nhiều. Cùng danh sách expert, trọng số softmax tính lại vẫn có thể khác. Phép tính bên trong expert và bước cộng gộp cũng có sai số riêng ở mỗi hệ thống. Bản ghi còn phải đi kèm số thứ tự lớp và vị trí token, với cùng cách đệm và cùng giới hạn tải. Lệch một vị trí thôi là bạn dùng đúng expert cho nhầm token.

Vậy trước khi nói "điểm tăng nhờ router replay", hãy đo mức nhiễu có sẵn trên cùng một bộ đầu vào cố định: chạy lại y hệt, đổi kích thước batch, rồi chạy cùng checkpoint trên hai hệ thống. [TM3](lesson:tm-system-audit) bàn kỹ hơn về hai kiểu replay, chép lựa chọn và chép cả giá trị trọng số, cùng việc theo dõi nguồn gốc của cache.

[[27 quiz]]
.qs
Q: Vì sao tách expert thành nhiều expert nhỏ hơn lại có lợi, dù khối lượng tính toán không đổi?
A) Vì GPU không còn phải chứa hết mọi expert
*B) Vì số cách ghép đội tăng rất mạnh, nên mỗi token có một đội sát nhu cầu hơn
C) Vì router có ít lựa chọn hơn nên ít nhầm hơn
D) Vì tải tự động chia đều, không cần loss phụ
E: Chọn 8 trong 64 có khoảng $4{,}4$ tỉ tổ hợp, chọn 2 trong 16 chỉ có 120. Bộ nhớ không giảm, và router vẫn có thể dồn tải nên vẫn cần loss cân bằng.

Q: Expert dùng chung (shared) có nhiệm vụ gì?
A) Thay router quyết định token nào đi đâu
*B) Chạy cho mọi token, giữ kiến thức phổ biến để các expert khác chuyên sâu hơn
C) Nhận những token bị bỏ khi expert khác quá tải
D) Chỉ chạy lúc suy luận để tăng độ ổn định
E: Không có nó, nhiều expert phải học trùng cùng một phần kiến thức chung. Nó luôn được bật cho mọi token, chứ không phải chỗ dự phòng khi quá tải.

Q: Các expert nằm rải trên nhiều GPU. Gửi token đi và gom kết quả về là kiểu giao tiếp nào?
A) All-reduce
*B) All-to-all
C) Broadcast
D) Không cần giao tiếp
E: Mỗi GPU có token muốn gặp expert ở mọi GPU khác, nên ai cũng gửi cho ai rồi nhận kết quả về. All-reduce dùng khi mọi GPU cần cùng một tổng, chẳng hạn khi cộng gradient.
[[/]]
