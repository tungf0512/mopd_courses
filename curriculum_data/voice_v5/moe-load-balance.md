@lesson moe-load-balance | MX3 | Cân Bằng Tải: Sức Chứa, Loss Phụ, Bias Và Expert Choice
@sig meaning.h3.p.p.formula.p.anim.h3.p.ul.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.h3.ul.p.p.code.conceptlab.summary.reflist.quiz
@title
Cân bằng tải giữa các expert: bốn cách và cái giá của từng cách
@short
Cân bằng tải
@lede
Năm token cùng muốn vào một cửa, còn cửa thứ tư thì không ai ghé. Bạn sẽ bắt vài token bỏ lượt, phạt người chia đường, chỉnh lén điểm số, hay để các cửa tự chọn khách?
@studio
- Kể lại bài này bằng hình ảnh bốn quầy thu ngân ở siêu thị. Mỗi cách cân bằng tải ứng với quy định nào của siêu thị, và khách nào chịu thiệt?
- Cho tải 6, 1, 1, 0 với hệ số sức chứa $1{,}5$. Tính sức chứa, số token bị rơi, số chỗ trống, rồi tính loss phụ khi xác suất trung bình $P$ đều nhau. Con số cuối cùng có cho bạn biết tải đang lệch không?
- Bạn phục vụ một mô hình MoE chỉ cho người viết mã, nên tải lệch hẳn so với lúc huấn luyện. Liệt kê ba lựa chọn và cái giá của từng lựa chọn.
@body

[[0 meaning]]
.why Router ở MX2 được tự do gửi token tới expert nó thích, và nó có thể thích mãi một expert. Khi đó một GPU làm đến kiệt sức còn GPU bên cạnh ngồi chơi. Bài này so bốn cách xử lý chuyện ấy, kèm cái giá mà mỗi cách bắt bạn trả.
.learn
- Tính số token bị rơi và số chỗ trống khi biết hệ số sức chứa.
- Tìm một trường hợp loss phụ báo điểm đẹp trong khi mọi token dồn vào một expert.
- So sánh việc cân bằng bằng độ lệch cộng vào điểm số với việc cân bằng bằng loss.
.pre MX2 về router top-k và vì sao nó dễ dồn việc cho người quen, B5 về loss phụ của Switch.
.next MX4 về chi phí của các expert nằm im, N3 về cách cài các cơ chế này thành mã.
[[/]]

## MX3.1 | Tám token, bốn cửa, một hàng dài

Router vừa chọn chỗ cho tám token. Năm token muốn vào expert 1, hai token vào expert 2, một token vào expert 3, và không ai vào expert 4. Nếu mỗi expert nằm trên một GPU thì GPU thứ nhất phải làm năm phần việc, còn GPU thứ tư ngồi chơi. Cả bốn lại phải chờ nhau rồi mới sang được lớp tiếp theo, nên thời gian của cả lớp do GPU bận nhất quyết định.

Phần cứng còn thêm một đòi hỏi: nó chạy nhanh khi các khối dữ liệu có kích thước cố định, trong khi số khách của mỗi expert thì thay đổi liên tục. Vì vậy những hệ thống như [GShard](https://arxiv.org/abs/2006.16668) và Switch ấn định trước cho mỗi expert một **sức chứa** $C$, tức số token tối đa được nhận. Công thức bên trái dưới đây tính sức chứa ấy. Công thức bên phải là khoản phạt lệch tải bạn đã gặp ở [B5](lesson:b-moe), chưa nhân hệ số; MX3.3 sẽ mổ xẻ nó.

[[4 formula]]
% công thức (giữ nguyên): C=\left\lceil \text{CF}\cdot\frac{k\,T}{E}\right\rceil,\qquad \mathcal L_{\text{aux}}=E\sum_{i=1}^{E}f_i\,P_i
.cap Sức chứa là phần chia đều $kT/E$ nhân thêm một hệ số dự phòng rồi làm tròn lên. Loss phụ lớn khi expert đông khách cũng là expert được router ưa thích.
[[/]]

Ở đây $T$ là số token, $E$ là số expert, $k$ là số expert mà mỗi token dùng, và $\text{CF}$ là hệ số dự phòng. Trong loss phụ, $f_i$ là phần token *thật sự* được gửi tới expert $i$, còn $P_i$ là xác suất trung bình mà router *dành cho* nó. Hai đại lượng này nghe rất giống nhau. Một bên đếm người đã vào cửa, bên kia lấy trung bình ý muốn. Lỗ hổng ở MX3.3 nằm đúng giữa hai thứ ấy.

[[6 anim]]
% scene=capacity id=anim-moe-load-balance-1
.lens Tăng hệ số sức chứa rồi theo dõi hai con số. Token bị rơi ít đi thì chỗ trống nhiều lên.
[[/]]

## MX3.2 | Chọn sức chứa là chọn loại lãng phí

Trong công thức sức chứa, bạn chỉ được tự chọn một số, là hệ số dự phòng. Ta thử vài giá trị với chính ví dụ trên: tải 5, 2, 1, 0 và $k=1$, nên phần chia đều là $8/4=2$ token mỗi expert. Với mỗi giá trị của $\text{CF}$, ta đếm số token không có chỗ và số chỗ không có token.

- $\text{CF}=1{,}0$: sức chứa 2. Expert 1 nhận 2 trong 5 token nên 3 token bị rơi, và còn 3 chỗ trống ở hai expert cuối.
- $\text{CF}=1{,}5$: sức chứa 3. Rơi $5-3=2$, trống $1+2+3=6$.
- $\text{CF}=2{,}0$: sức chứa 4. Rơi 1, trống 9.
- $\text{CF}=2{,}5$: sức chứa 5. Không rơi token nào, nhưng trống tới 12 chỗ.

Token bị rơi không biến mất khỏi câu. Nó đi thẳng qua kết nối tắt (residual, ở F7), chỉ là không được lớp này xử lý. Chỗ trống thì vẫn tốn thời gian, vì ma trận đã cấp phát đủ kích thước. Khi tải lệch như vậy, kéo $\text{CF}$ về phía nào bạn cũng mất một thứ. Muốn bớt lãng phí thật sự, ta phải chữa độ lệch của tải.

Rơi token còn gây một rắc rối khó thấy hơn. Token nào bị rơi tùy vào **các token khác trong cùng batch**, vì chúng tranh nhau chỗ. Cùng một câu, ghép với những câu hàng xóm khác, có thể cho ra kết quả khác. Nếu bạn đang làm RL hoặc cần tái lập kết quả, hãy hỏi xem hệ thống phục vụ có rơi token hay không.

## MX3.3 | Loss phụ: phạt sự lệch, và một điểm mù

Cách chữa đầu tiên người ta nghĩ tới là thêm một khoản phạt: tải càng lệch, loss càng cao. Đó là loss phụ $\mathcal L_{\text{aux}}$ ở công thức trên. Trong ví dụ, $f=(5,2,1,0)/8$. Nếu router dành xác suất trung bình $P=(0{,}4;\,0{,}3;\,0{,}2;\,0{,}1)$, loss phụ bằng $4\times(5\times0{,}4+2\times0{,}3+1\times0{,}2)/8=1{,}400$. Khi cả $f$ lẫn $P$ đều nhau thì nó bằng $1{,}000$. Nhìn hai số ấy, ai cũng muốn kết luận: 1 là điểm đẹp, cứ kéo loss xuống 1 là xong.

Giờ hãy thử một trường hợp xấu nhất: $f=(1,0,0,0)$, mọi token dồn vào expert 1, trong khi $P$ đều ở $0{,}25$. Thay vào công thức: $4\times(1\times0{,}25)=1{,}000$. Vẫn đúng điểm đẹp! Chuyện này có thể xảy ra thật. Chỉ cần expert 1 luôn hơn các expert khác một chút rất nhỏ thì xác suất trung bình gần như đều, nhưng phép lấy lớn nhất lần nào cũng chọn một người.

:::slow Router chia đều xác suất, sao token vẫn dồn một chỗ?
Cho token nào router cũng đưa ra $(0{,}26;\,0{,}25;\,0{,}25;\,0{,}24)$. Nhìn xác suất, router gần như không thiên vị ai, nên $P$ rất đều. Nhưng top-1 không bốc thăm theo xác suất, nó lấy người cao nhất. Tám token thì cả tám vào expert 1, và $f=(1,0,0,0)$. Loss phụ là $4\times0{,}26=1{,}04$, thấp hơn hẳn $1{,}400$ của ví dụ trước, dù tải ở đây lệch hơn nhiều.
:::

Vì vậy đừng chỉ theo dõi giá trị loss phụ, hãy vẽ cả $f$.

Ngay cả khi báo đúng, loss phụ còn kéo ngược với việc học. Nó bảo router "chia đều đi" kể cả khi dữ liệu thật sự cần lệch. Hệ số của nó lớn thì tải đẹp mà chất lượng giảm, hệ số nhỏ thì ngược lại, và mỗi mô hình lại phải dò một lần.

## MX3.4 | Một bộ điều nhiệt thay cho loss

Nếu khoản phạt làm nhiễu việc học, liệu ta có thể cân bằng mà không đụng tới gradient? [Nhóm DeepSeek](https://arxiv.org/abs/2408.15664) đề xuất như sau. Mỗi expert có một độ lệch $b_i$ được cộng vào điểm số khi **chọn** top-$k$, nhưng bị bỏ ra khi tính trọng số trộn. Sau mỗi bước huấn luyện, expert quá tải bị trừ đi một lượng $\gamma$, expert thiếu tải được cộng thêm $\gamma$. Việc cân bằng nhờ thế không gửi gradient nào vào tham số.

Cơ chế này hoạt động như bộ điều nhiệt trong phòng: nóng quá thì hạ, lạnh quá thì tăng. Và nó có cùng cái khó của bộ điều nhiệt. Bước chỉnh quá nhỏ thì phản ứng chậm, quá lớn thì cứ vọt qua vọt lại. Lab đo mức quá tải của expert đông nhất so với trung bình, lấy ở các bước cuối. Không chỉnh gì thì mức ấy là $0{,}93$. Với $\gamma=0{,}0001$ nó còn $0{,}56$, với $\gamma=0{,}001$ còn $0{,}14$, với $\gamma=0{,}01$ là $0{,}16$, và tới $\gamma=0{,}1$ thì lại lên $0{,}50$. Chỗ tốt nằm ở giữa. Vị trí của nó tùy vào thang đo của logit, nên đừng chép $\gamma$ từ lab sang mô hình thật.

Kỹ thuật này được dùng trong [DeepSeek-V3](https://arxiv.org/abs/2412.19437). Có hai điều cần để ý nếu bạn dùng nó. Thứ nhất, $b_i$ là một trạng thái nằm ngoài optimizer thông thường, nên phải tự nhớ lưu nó cùng checkpoint. Thứ hai, khi fine-tune trên một loại dữ liệu hẹp, "mọi expert đông như nhau" có thể không còn là điều bạn muốn.

:::far Hệ số phạt cố định, hay cái giá tự chỉnh?
MX3.3 dùng một hệ số cố định, MX3.4 để độ lệch tự dời theo số đo. [R17](lesson:rl-constraints-risk) đi đúng hai bước ấy khi giữ agent trong ngân sách chi phí: hệ số phạt cố định không biết ngân sách là bao nhiêu, nên người ta cho nó tăng khi tiêu quá tay và giảm khi còn dư, theo phương pháp Lagrange. Có thể đọc $-b_i$ như giá vào cửa của expert $i$, đông thì tăng giá. Cả hai vòng điều chỉnh cũng chung một bệnh là dao động khi bước chỉnh quá lớn.
:::

## MX3.5 | Đảo chiều: để expert chọn token

Cả ba cách vừa rồi đều để token chọn expert, rồi tìm cách xử lý hậu quả. [Expert Choice](https://arxiv.org/abs/2202.09368) lật ngược câu hỏi: mỗi expert nhìn cả batch và lấy đúng $C$ token có điểm cao nhất với mình. Tải vì thế luôn đều tuyệt đối. Trong lab, bốn expert mỗi người nhận 2 token, không hơn không kém.

Phần thiệt chuyển sang phía token. Số expert mà tám token nhận được là 3, 2, 2, 1, 0, 0, 0, 0, tức một nửa số token không được ai chọn. Đôi khi đó lại là điểm mạnh, vì token khó được nhiều expert cùng xử lý. Nhưng khi sinh văn bản từng token thì có một trở ngại từ gốc. Muốn biết expert có chọn token này không, phải so nó với các token khác trong batch, kể cả những token **đứng sau** nó. Lúc đang sinh, những token đó chưa tồn tại. Vì thế cách này hợp với bộ mã hóa hơn, còn muốn dùng cho giải mã thì phải sửa thêm.

## MX3.6 | Đọc biểu đồ tải ra sao?

Dù chọn cách nào, bạn vẫn phải nhìn vào $f$. Bốn thói quen sau giúp biểu đồ khỏi đánh lừa bạn:

- **Vẽ riêng từng lớp.** Trung bình trên 60 lớp có thể rất đều trong khi hai lớp đã sụp hoàn toàn.
- Tách theo loại dữ liệu. Tải đều trên tập huấn luyện trộn mà lệch hẳn khi phục vụ toàn mã nguồn là chuyện bình thường, và hệ thống phục vụ phải chịu được điều đó.
- Theo dõi tỉ lệ token bị rơi theo vị trí trong câu. Một số cách cài đặt ưu tiên token đến trước, nên phần cuối câu bị rơi nhiều hơn.
- So với mức ngẫu nhiên. Với batch nhỏ, tải vẫn lệch vì may rủi, kể cả khi router hoàn hảo.

Khi biểu đồ đã đẹp, bạn mới biết được một điều: không expert nào bị bỏ phí. Router chọn **đúng** hay chưa lại là câu hỏi khác. Một router tung đồng xu cũng cho tải rất đều mà chẳng học được gì. Vì thế hãy luôn đọc biểu đồ tải cùng với loss của bài toán chính.

Từ đầu tới giờ ta lo cho những expert quá bận. [MX4](lesson:moe-cost) quay sang những expert nằm im: có rất nhiều tham số không dùng tới thì rẻ ở đâu và đắt ở đâu?

[[27 code]]
.title MX3 · Thử bốn cách cân bằng tải
.prompt Trước khi mở mã, hãy tự tính sức chứa, số token rơi và số chỗ trống cho tải 5, 2, 1, 0 ở bốn giá trị $\text{CF}$. Sau đó đổi tải thành 6, 1, 1, 0 và đoán xem dòng nào thay đổi nhiều nhất.
.explain Phần đầu lặp lại bảng sức chứa và hai giá trị loss phụ. Phần giữa mô phỏng một router có thiên vị cố định rồi chỉnh $b_i$ với năm tốc độ, bạn sẽ thấy tải tốt lên rồi xấu đi khi $\gamma$ tăng. Phần cuối cho expert chọn token. Dữ liệu đều tự đặt và chạy trên CPU, nên hãy tin hình dạng của kết quả hơn là từng con số.
[[/]]

[[28 conceptlab]]
% model=routing id=clab-moe-load-balance
.lens Một trọng số cố định chia bài cho hai bên. Đổi tỉ lệ thật của loại bài A và xem trọng số ấy lệch khỏi nhu cầu ra sao.
[[/]]

[[29 summary]]
.items
- Sức chứa lớn thì phí chỗ trống, sức chứa nhỏ thì rơi token. Chữa độ lệch của tải có lợi hơn là đi tìm một điểm giữa hai cái thiệt.
- Loss phụ có thể bằng đúng 1 ngay cả khi mọi token dồn vào một expert. Luôn vẽ phần token thật sự được gửi đi.
- Độ lệch $b_i$ chỉ dùng khi chọn, nên cân bằng được tải mà không trộn thêm gradient. Bước chỉnh quá lớn làm tải dao động.
- Để expert chọn token thì tải đều tuyệt đối, đổi lại có token không được ai xử lý, và cách này khó dùng khi sinh từng token.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Bốn expert được gửi 5, 2, 1, 0 token, mỗi expert chỉ chứa được 2. Có mấy token bị rơi?
A) 5
B) 2
*C) 3
D) 0
E: Expert đầu nhận 5 mà chỉ giữ được 2, nên 3 token rơi. Các expert còn lại chưa vượt sức chứa.

Q: Một token bị rơi ở một lớp MoE. Chuyện gì xảy ra với nó?
A) Cả batch phải tính lại để nó có chỗ
B) Nó bị xóa khỏi câu
C) Nó được gửi lại ở bước huấn luyện sau
*D) Nó đi qua đường nối tắt, lớp đó không xử lý nó
E: Lớp MoE cộng thêm 0 cho token này, nên giá trị trên đường nối tắt đi tiếp nguyên vẹn sang lớp sau.

Q: Bạn thấy loss phụ bằng đúng $1{,}000$. Kết luận nào chắc chắn?
A) Không token nào bị rơi
B) Router đã học xong
C) Mọi expert nhận số token bằng nhau
*D) Chưa kết luận được là tải đã đều
E: $f=(1,0,0,0)$ với $P$ đều nhau cũng cho đúng 1. Muốn biết tải có đều không thì phải nhìn thẳng vào $f$.

Q: Trong cách cân bằng không dùng loss phụ, độ lệch $b_i$ được dùng ở đâu?
A) Trong loss riêng của từng expert
*B) Chỉ khi chọn top-$k$
C) Cả khi chọn lẫn khi tính trọng số trộn
D) Chỉ khi tính trọng số trộn
E: Nhờ chỉ dùng lúc chọn, trọng số trộn và gradient không bị nó làm méo.

Q: Expert Choice bảo đảm điều gì?
A) Không token nào bị bỏ sót
B) Mỗi token được đúng $k$ expert xử lý
*C) Mọi expert nhận số token bằng nhau
D) Kết quả của một câu không phụ thuộc batch
E: Mỗi expert lấy đúng $C$ token nên tải luôn đều. Đổi lại, có token được nhiều expert chọn và có token không được ai chọn.

Q: Vì sao Expert Choice khó dùng nguyên dạng khi sinh văn bản từng token?
*A) Muốn chọn phải so với cả những token chưa sinh ra
B) Mọi token phải có cùng độ dài
C) Softmax không có đạo hàm ở bước này
D) Expert không chạy được khi batch thay đổi
E: Một token có được chọn hay không tùy vào cả batch, trong đó có những token đứng sau nó. Lúc sinh thì chúng chưa tồn tại.
[[/]]
