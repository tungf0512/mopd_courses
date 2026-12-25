@lesson nm-statistics | NM1 | Normalization từ Axes và State: BatchNorm, LayerNorm, Groups & Masks
@sig frameworkmap.meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.p.h3.p.p.p.h3.p.p.h3.p.p.h3.p.code.h3.p.p.p.summary.reflist.quiz
@title
Chuẩn hóa: ai được tính chung với ai?
@short
Chuẩn hóa: trục, buffer, train và eval
@lede
Cùng một bức ảnh, cùng một mô hình, mà kết quả đổi khi bạn xếp nó cạnh những bức ảnh khác. Với BatchNorm, chuyện ấy là bình thường. Để hiểu một lớp chuẩn hóa, chỉ cần hỏi hai câu: nó lấy trung bình trên những con số nào, và nó ghi nhớ gì cho lần sau?
@studio
- Với một batch câu và một batch ảnh, hãy kể ra: mỗi lớp chuẩn hóa gộp những con số nào, tham số học được nằm ở trục nào, và nó lưu lại gì?
- Tự tính BatchNorm cho hai giá trị $1$ và $3$: đầu ra khi train, buffer sau khi cập nhật, đầu ra khi eval. Rồi so phương sai của cả nhóm $0,2,4,6$ với phương sai của hai nửa.
- Chọn một mô hình bạn có, liệt kê mọi lớp chuẩn hóa của nó kèm: trục, mẫu số của phương sai, $\varepsilon$, chế độ train/eval, cách xử lý mask, và buffer nào nằm trong checkpoint.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Nhiều lỗi khó tìm, như kết quả eval khác hẳn train hay mô hình nhân quả lén nhìn tương lai, bắt nguồn từ một lớp chuẩn hóa gộp nhầm trục hoặc dùng nhầm thống kê. Biết ai được tính chung với ai, bạn sẽ thấy những lỗi ấy từ lúc đọc code.
.learn
- Chỉ ra với mỗi lớp: đầu ra tại một vị trí phụ thuộc vào những con số nào.
- Tính tay BatchNorm lúc train, lúc cập nhật buffer và lúc eval, với đúng mẫu số ở mỗi chỗ.
- Giải thích vì sao gom gradient từ các micro-batch không biến chúng thành một batch lớn khi có BatchNorm.
- Kiểm tra xem padding và token tương lai có lọt vào thống kê không.
.pre F5 đã giới thiệu các lớp chuẩn hóa; PB2 về trung bình, phương sai và cách tách phương sai theo nhóm; BP2 về shape.
.next NM2 suy gradient của lớp chuẩn hóa; NM3 nối với khởi tạo; OP3 bàn về gom gradient.
[[/]]

## NM1.1 | "Chuẩn hóa" là chuẩn hóa cái gì?

Trước khi hỏi ai được tính chung với ai, cần thống nhất tên gọi, vì từ "chuẩn hóa" được dùng cho ba việc khác nhau. Trừ trung bình của cả bộ dữ liệu trước khi huấn luyện là tiền xử lý. Biến điểm số thành các xác suất cộng lại bằng $1$ là softmax. Còn các lớp trong [F5](lesson:g1-backprop) thì chuẩn hóa activation ngay giữa mạng: trừ trung bình, chia cho độ lệch chuẩn. Bài này chỉ nói về việc thứ ba. Kết quả của nó có thể âm và không cần cộng thành $1$. Sau đó lớp thường còn nhân với $\gamma$ và cộng $\beta$, hai bộ tham số học được, nên trung bình và độ lớn cuối cùng lại khác nữa.

Lấy một batch câu có shape $[B,T,D]$: $B$ câu, $T$ token, mỗi token $D$ đặc trưng. `LayerNorm(D)` tính trung bình trên $D$ đặc trưng của từng token, nên các token không dính gì tới nhau. Khai báo `(T,D)` thì nó gộp cả trục thời gian, và token đầu câu giờ bị token cuối câu ảnh hưởng. Hai lớp này cùng tên LayerNorm. Vì vậy trước khi nói "lớp này không phụ thuộc batch" hay "lớp này giữ tính nhân quả", hãy viết ra trục được gộp.

[[5 anim]]
% scene=norm id=anim-nm-statistics-1
.lens Nhân hoặc cộng cùng một số vào cả đầu vào rồi xem đầu ra có đổi không.
[[/]]

[[6 conceptlab]]
% model=normalization id=nm-statistics-lab-1
.lens Đổi phương sai, $\varepsilon$ và hệ số $\gamma$. Thanh nào làm đầu ra thật sự to lên, dù phần lõi đã được chuẩn hóa?
[[/]]

## NM1.2 | BatchNorm: các mẫu trong batch nhìn thấy nhau

LayerNorm theo từng token là trường hợp dễ chịu, vì không ai dính tới ai. BatchNorm nằm ở đầu kia. Với đầu vào $[N,C]$, tức $N$ mẫu, mỗi mẫu có $C$ kênh (mỗi kênh là một đặc trưng), nó lấy từng kênh rồi tính trung bình và phương sai qua $N$ mẫu. Nếu đầu vào là $[N,C,L]$ thì độ dài $L$ cũng được gộp vào; trong CNN, các chiều không gian cũng vậy. Những con số được gộp không cần phải độc lập theo nghĩa thống kê, chúng đơn giản là những gì đang có trong tensor.

Hệ quả là khi một mẫu thay đổi, trung bình của kênh đổi, và đầu ra của mọi mẫu khác đổi theo. Gradient cũng vướng vào nhau như thế, NM2 sẽ suy ra cụ thể. Với mô hình sinh văn bản, điều này đặc biệt nguy hiểm. Nếu các vị trí tương lai được tính chung vào trung bình, thông tin rò về quá khứ theo một lối mà mask trong attention không hề chặn. Chuẩn hóa từng token thì không mở lối này, dù các phần khác của mô hình vẫn phải tự lo mask của mình.

## NM1.3 | Lúc train và lúc eval, hai nguồn thống kê

Nếu kết quả phụ thuộc vào các mẫu cùng batch thì khi đánh giá mỗi lần một mẫu, trung bình của batch chẳng còn nghĩa gì. Vì vậy BatchNorm giữ một bộ **running buffer**, tức trung bình và phương sai tích lũy dần trong lúc train. Theo PyTorch 2.15, mặc định là lúc train dùng thống kê của batch hiện tại và cập nhật buffer, lúc eval dùng buffer. Nếu đặt `track_running_stats=False` thì lúc eval cũng dùng batch hiện tại. Như vậy lớp này mang hai loại trạng thái: $\gamma,\beta$ học bằng gradient, còn buffer được trộn dần với số liệu mới sau mỗi batch và không cần gradient nào.

LayerNorm và RMSNorm không cần buffer, vì mỗi token luôn có đủ đặc trưng để tự tính. Chúng làm y hệt nhau lúc train và eval, còn cả mô hình vẫn có thể khác do dropout. GroupNorm chia các kênh thành nhóm rồi gộp trong từng mẫu, InstanceNorm gộp riêng từng kênh của từng mẫu; cả hai đều không gộp qua batch trong cách dùng phổ biến.

Chỗ hay vấp là tưởng `no_grad` khóa được mọi thứ. Buffer được cập nhật mà không cần gradient, nên ở chế độ train, forward trong `no_grad` *vẫn* làm nó thay đổi. Ngược lại, ở chế độ eval, $\gamma$ và $\beta$ vẫn có thể nhận gradient. Muốn giữ nguyên một backbone đóng băng, bạn phải lo cả hai: tắt gradient cho tham số, và đặt đúng chế độ cho các lớp có buffer.

## NM1.4 | Hai phương sai, hai mẫu số

Có một chi tiết nhỏ mà người tự cài BatchNorm hay lệch. Với $m$ giá trị trong một kênh, lượt forward khi train chia tổng bình phương cho $m$. Còn phương sai đem đi cập nhật buffer lại chia cho $m-1$, tức ước lượng không chệch mà bạn gặp ở PB2. Hai mẫu số khác nhau vì hai việc khác nhau: forward muốn chính $m$ con số đang có ra phương sai đúng $1$, còn buffer muốn đoán phương sai của cả nguồn dữ liệu từ $m$ mẫu. Số $\varepsilon$ dương giữ cho phép chia không gặp $0$, nhưng thư viện vẫn có thể từ chối train với một kênh chỉ có một giá trị.

Thử với hai giá trị $1$ và $3$. Trung bình $\mu=2$, tổng bình phương độ lệch là $1+1=2$, nên phương sai cho forward là $1$, còn phương sai không chệch là $2$. Giả sử buffer đang là trung bình $0$, phương sai $1$, và $\alpha=0{,}1$. Quy tắc cập nhật là $\text{mới}=(1-\alpha)\cdot\text{cũ}+\alpha\cdot\text{vừa đo}$. Buffer trung bình thành $0{,}9\cdot0+0{,}1\cdot2=0{,}2$, buffer phương sai thành $0{,}9\cdot1+0{,}1\cdot2=1{,}1$.

Cẩn thận với tên gọi: thư viện cũng gọi $\alpha$ là momentum, nhưng nó nhân với giá trị *mới*, còn momentum $\beta$ của optimizer nhân với giá trị *cũ*. Hiểu lộn thì buffer sẽ nhớ quá lâu hoặc quên quá nhanh.

Để dễ tính, ta đặt $\varepsilon=0$. Lúc train, đầu ra là $(-1,\,1)$. Chuyển ngay sang eval, đầu ra là $(1-0{,}2)/\sqrt{1{,}1}\approx0{,}76$ và $(3-0{,}2)/\sqrt{1{,}1}\approx2{,}67$. Khác hẳn! Không có lỗi nào ở đây cả. Buffer mới nhìn đúng một batch nên còn xa số liệu thật, và nó cần nhiều batch nữa mới theo kịp.

## NM1.5 | Bốn mẫu một lượt hay hai mẫu hai lượt?

OP3 nói rằng gom gradient chỉ khớp với batch lớn khi mỗi mẫu được tính độc lập. BatchNorm phá điều kiện ấy, và ta đo được nó phá tới đâu. Bốn giá trị $0,2,4,6$ đi chung có trung bình $3$, phương sai $5$, đầu ra là $(-3,-1,1,3)/\sqrt5$. Tách thành $(0,2)$ và $(4,6)$ thì mỗi nửa có phương sai $1$, và đầu ra là $(-1,1,-1,1)$. Số $0$ và số $4$ giờ cho cùng một kết quả! Hai lượt forward đã là hai hàm khác nhau, nên không cách chia gradient nào hàn lại được.

Vậy muốn ghép thống kê của hai nửa thì sao? Lấy trung bình hai phương sai chỉ được $1$, vì bạn đã bỏ quên khoảng cách giữa hai nửa. Trung bình của chúng là $1$ và $5$, hai số này có phương sai $4$. Cộng phần bên trong với phần ở giữa: $1+4=5$, đúng bằng phương sai của cả bốn. Đây là phép tách phương sai ở PB2, phương sai chung bằng phần trong nhóm cộng phần giữa các nhóm, chỉ khác là nhóm bây giờ là một micro-batch. Các bản BatchNorm đồng bộ giữa nhiều máy phải gộp theo kiểu này. Việc DDP gộp *gradient* giữa các máy không kéo theo việc gộp thống kê.

## NM1.6 | Padding có lọt vào trung bình không?

Biết ai được tính chung với ai rồi, ta dùng ngay cho một lỗi hay gặp ở batch câu dài ngắn khác nhau. Một lớp chuẩn hóa thông thường không biết token nào là padding, vì không ai nói cho nó. `LayerNorm(D)` vô can: padding tự tính phần của mình và không đụng tới token khác, dù vector của nó vẫn khác $0$ và vẫn cần được mask ở những chỗ sau. BatchNorm gộp qua batch và độ dài, hay LayerNorm gộp cả $(T,D)$, thì khác: câu càng nhiều padding, thống kê càng bị kéo lệch.

Nếu bạn cần chuẩn hóa có mask, hãy chia cho số phần tử *hợp lệ*, và quyết định trước sẽ làm gì khi chỉ còn một phần tử hoặc không còn phần tử nào. Một kiểu rò khác nằm ngoài mô hình: tính trung bình tiền xử lý trên cả tập đánh giá. Khi ấy bài kiểm tra đã góp phần vào việc học. Trung bình tiền xử lý phải lấy từ tập huấn luyện rồi giữ cố định.

## NM1.7 | Sáu dòng cần ghi cho mỗi lớp

Khi đọc hoặc viết một lớp chuẩn hóa, bạn nên ghi: cách xếp tensor, trục được gộp và trục của $\gamma,\beta$, mẫu số của phương sai cùng $\varepsilon$, chế độ train hay eval kèm quy tắc cập nhật buffer, cách xử lý mask, và buffer nào phải nằm trong checkpoint. Sau đó chọn một đầu ra bất kỳ rồi tự hỏi nó phụ thuộc những con số nào. Trả lời được thì bạn đã biết lớp này có dùng được trong mô hình nhân quả hay không, và có chịu được việc chia nhỏ batch hay không. Lab dưới đây tính lại mọi con số ở trên bằng Python thuần.

[[26 code]]
.title NM1 · BatchNorm lúc train, lúc eval, và khi chia đôi batch
.prompt Tính tay cho hai giá trị $1$ và $3$: hai loại phương sai, buffer mới với $\alpha=0{,}1$, đầu ra lúc train và lúc eval. Rồi thử $\alpha=1$: đầu ra lúc eval có trùng lúc train không, và vì sao vẫn chưa?
.explain Lab chỉ làm số học, chưa gọi BatchNorm của thư viện. Hãy tìm dòng in $1$, $4$, $5$: phương sai trong mỗi nửa, phương sai giữa hai nửa, và phương sai chung.
[[/]]

## NM1.8 | LayerNorm xóa thông tin gì?

Mọi phép chuẩn hóa đều vứt bớt một thứ, và ta nên biết đó là thứ gì. Lấy ba vector đặc trưng $(1,2,3)$, $(10,20,30)$ và $(11,12,13)$. Qua LayerNorm, khi chưa nhân $\gamma$ và cộng $\beta$, cả ba cho cùng một kết quả $(-1{,}22;\,0;\,1{,}22)$. Độ lớn chung và mức nền chung đã biến mất, chỉ còn hình dạng: thấp, giữa, cao.

RMSNorm giữ lại nhiều hơn một chút. Hai vector đầu vẫn trùng nhau vì chỉ khác một hệ số nhân. Vector thứ ba thì được nhận ra: chia cho căn trung bình bình phương $12{,}03$, nó thành $(0{,}914;\,0{,}998;\,1{,}081)$. Không trừ trung bình nên mức nền vẫn còn thấy được.

Mất độ lớn có hại không? Thường thì không, vì đường residual đi vòng qua lớp chuẩn hóa và mang độ lớn gốc theo. Nhưng nếu bạn đặt lớp chuẩn hóa ngay trước đầu ra dự đoán một đại lượng có thang đo, chẳng hạn giá trị của một trạng thái, thì các lớp sau phải đoán lại thang đo chỉ từ hình dạng. Cho nên trước khi thêm một lớp như vậy, hãy thử tìm hai đầu vào khác nhau mà nó sẽ biến thành một.

:::far GRPO cũng chuẩn hóa, nhưng chuẩn hóa điểm thưởng
Ở chương 2, GRPO lấy một nhóm câu trả lời cho cùng một prompt, trừ điểm trung bình của nhóm rồi chia cho độ lệch chuẩn. Đó là phép tính của BatchNorm, đem áp lên điểm thưởng, và nó cũng xóa độ lớn: nhóm có điểm $(0;\,0{,}01)$ và nhóm $(0;\,1)$ cho cùng tín hiệu $(-1;\,1)$ khi chưa thêm $\varepsilon$. Ở đó không có đường residual nào mang độ lớn theo. U1 sẽ hỏi có nên giữ phép chia ấy không.
:::

[[31 summary]]
.items
- Tên lớp chưa cho biết nó gộp trục nào. Hãy hỏi mỗi đầu ra phụ thuộc vào những con số nào.
- BatchNorm dùng batch hiện tại khi train và buffer khi eval. Buffer vẫn cập nhật dù bạn ở trong `no_grad`.
- Chia nhỏ batch là đổi hàm forward của BatchNorm. Gom gradient không ghép lại được thống kê.
[[/]]

[[32 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[33 quiz]]
.qs
Q: Một kênh BatchNorm có hai giá trị $1$ và $3$. Phương sai dùng trong forward và phương sai không chệch lần lượt là bao nhiêu?
A) $1$ và $1$
B) $2$ và $1$
*C) $1$ và $2$
D) $2$ và $2$
E: Tổng bình phương độ lệch là $1+1=2$. Forward chia cho $m=2$, bản không chệch chia cho $m-1=1$.

Q: Buffer đang là trung bình $0$, phương sai $1$. Với $\alpha=0{,}1$ và hai giá trị $1$, $3$, buffer mới là gì?
A) $2$ và $1$
B) $1$ và $2$
C) $0$ và $1$
*D) $0{,}2$ và $1{,}1$
E: Giữ $0{,}9$ phần cũ, thêm $0{,}1$ phần vừa đo: $0{,}1\cdot2=0{,}2$ và $0{,}9\cdot1+0{,}1\cdot2=1{,}1$. Buffer phương sai dùng bản không chệch, tức là $2$.

Q: Trên đầu vào $[B,T,D]$, `LayerNorm` khai báo `(T,D)` có chuẩn hóa riêng từng token không?
*A) Không, nó tính trung bình trên cả trục thời gian
B) Có, vì LayerNorm lúc nào cũng xử lý từng token
C) Không, nó gộp qua trục batch
D) Có, vì nó không dùng buffer
E: Trục được khai báo quyết định tất cả. Gộp cả $T$ thì token sau ảnh hưởng tới token trước, và mô hình nhân quả bị rò thông tin.

Q: Mô hình ở chế độ train, forward nằm trong `no_grad`. Buffer của BatchNorm có đứng yên không?
A) Có
*B) Không, cập nhật buffer không cần tới gradient
C) Có, nếu $\gamma$ đã đóng băng
D) Có, vì `no_grad` chuyển lớp sang chế độ eval
E: Đóng băng tham số và đóng băng buffer là hai việc riêng. Muốn buffer đứng yên, hãy chuyển các lớp ấy sang chế độ eval.

Q: Lớp nào phân biệt được $(1,2,3)$ với $(11,12,13)$?
*A) RMSNorm
B) LayerNorm
C) Cả hai
D) Không lớp nào
E: Hai vector chỉ khác nhau một mức nền. LayerNorm trừ trung bình nên xóa mất mức nền ấy, RMSNorm thì không trừ.
[[/]]
