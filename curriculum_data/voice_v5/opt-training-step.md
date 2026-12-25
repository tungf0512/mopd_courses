@lesson opt-training-step | OP3 | Một Training Step có Nghĩa: Denominators, Clipping, AMP, DDP & Schedule
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.h3.p.quiz
@title
Một bước huấn luyện: gradient nào thật sự tới optimizer?
@short
Một bước huấn luyện, từ loss tới step
@lede
Bạn gọi `loss.backward()` rồi `optimizer.step()`, mọi thứ chạy êm. Nhưng giữa hai dòng ấy, gradient đã bị chia, cộng, nhân, cắt và gửi qua lại giữa các máy. Thứ optimizer nhận được có còn là gradient của loss bạn định tối ưu không?
@studio
- Kể lại bằng lời hành trình của gradient qua bốn việc: gộp, trả về thang gốc, cắt norm, cập nhật. Vì sao đổi chỗ hai việc thì kết quả đổi theo?
- Tự tính bốn ví dụ của bài trên giấy: hai micro-batch có $1$ và $3$ token, phản ví dụ về clipping, loss nhân $8$, và trọng số của từng máy trong DDP.
- Chọn một vòng huấn luyện bạn có trong tay rồi ghi ra: loss là gì, mask và mẫu số lấy từ đâu, thứ tự các phép, khi nào bỏ bước, lịch learning rate đếm theo đồng hồ nào, và cần lưu gì để chạy tiếp.
@body

[[0 meaning]]
.why Một bước huấn luyện gồm nhiều phép nhỏ, và mỗi phép đều có thể lặng lẽ đổi bài toán bạn đang giải. Bài này đi theo gradient từ loss tới optimizer để bạn biết ở mỗi chặng nó mang đơn vị gì và đã bị chia cho bao nhiêu.
.learn
- Tính đúng trung bình toàn cục khi các micro-batch có số token khác nhau, và biết gom gradient giữ được gì, không giữ được gì.
- Giải thích vì sao gộp rồi mới cắt cho kết quả khác với cắt rồi mới gộp.
- Theo dõi hệ số nhân loss trong AMP, bước bị bỏ khi gradient hỏng, và phép lấy trung bình giữa các máy trong DDP.
- Chọn đồng hồ cho lịch learning rate và biết phải lưu những gì để chạy tiếp.
.pre OP1 về momentum, OP2 về trạng thái của Adam, F4 về gộp và clip; PB2 về trung bình có trọng số. P2, S3 và SF3 sẽ đưa các bước này vào mã thật.
.next BP3 xem autograd ghi và giữ gradient ra sao; NM1 gặp lớp phụ thuộc vào cả batch; PG5 trở lại chuyện gộp loss trong RL.
[[/]]

## OP3.1 | Mỗi lần cập nhật phải ứng với một loss rõ ràng

Ở OP2, gradient tới tay Adam như một con số cho sẵn. Trong một lần huấn luyện thật, con số ấy là kết quả của nhiều lần cộng và chia, nên trước hết cần chốt nó là gradient của loss nào.

Trong bài này, loss của cả bước là tổng loss của mọi token hợp lệ chia cho số token hợp lệ $N$, tất cả tính tại cùng một bộ tham số $\theta$ trước khi cập nhật. Chỉ nói "batch size bằng 32" thì chưa đủ, vì các câu dài ngắn khác nhau, có token bị mask, tức không được tính vào loss, và có khi còn có trọng số riêng cho từng mẫu.

Thử một ví dụ bé xíu. Batch được chia làm hai micro-batch, tức hai phần nhỏ chạy lần lượt cho vừa bộ nhớ. Phần đầu có $1$ token hợp lệ, gradient trung bình là $2$. Phần sau có $3$ token, gradient trung bình là $6$. Trung bình trên cả bốn token là

$$\frac{1\cdot2+3\cdot6}{4}=5$$

Còn trung bình của hai trung bình là $(2+6)/2=4$. Một bên coi mọi token ngang nhau, một bên coi mọi micro-batch ngang nhau. PB2 đã nói trước chuyện này: muốn ghép trung bình các nhóm thành trung bình chung thì phải nhân trọng số theo tỉ lệ nhóm, ở đây là $\tfrac14$ và $\tfrac34$. Vì vậy thói quen chia loss của mỗi phần cho số lần gom chỉ cho ra trung bình theo token khi các phần có cùng số token hợp lệ.

[[4 anim]]
% scene=lrsched id=anim-opt-training-step-1
.lens Theo dõi learning rate thay đổi qua từng bước, và sai số dừng lại ở đâu với mỗi lịch. Phần còn lại của một bước huấn luyện, tức phép cộng gradient giữa các máy, nằm ở hoạt cảnh thứ hai của bài.
[[/]]

[[5 conceptlab]]
% model=reduction id=opt-training-step-lab-1
.lens Giữ nguyên loss trung bình của từng câu, chỉ đổi số token được chấm. Trung bình theo token và trung bình theo câu tách nhau ra từ lúc nào?
[[/]]

:::far Mẫu số này sẽ đi theo bạn tới tận RL
[SF3](lesson:sft-packing) hỏi lại câu này khi ghép nhiều ví dụ vào một hàng: chia cho số token hay cho số ví dụ? [PG5](lesson:pg-weighting) hỏi lần nữa với các câu trả lời do policy sinh ra. Ở đó có thêm một điều mới: độ dài câu là thứ mô hình vừa tự quyết định, nên mẫu số cũng đổi theo policy. Mỗi lần gặp chữ `mean` trong mã, hãy hỏi một token trong câu dài và một token trong câu ngắn, bên nào nặng hơn.
:::

## OP3.2 | Gom gradient có giống chạy một batch lớn không?

Chia đúng mẫu số rồi, người ta hay tin rằng gom gradient từ nhiều phần nhỏ cũng như chạy một batch lớn. Điều đó đúng nếu mỗi mẫu được tính độc lập với các mẫu khác. Bạn cộng phần tử số của từng micro-batch, mọi phần đều tính tại cùng $\theta$, chia cho đúng $N$ rồi cập nhật một lần: gradient khớp với gradient của batch lớn.

Cập nhật ngay sau mỗi phần thì khác hẳn. Phần thứ hai lúc này được tính tại một $\theta$ đã dịch chuyển, optimizer cũng đã ghi thêm vào lịch sử của nó. Không có hệ số nào biến hai bước nhỏ ấy thành một bước lớn. Số hạng phạt (regularization) cũng cần để ý: cộng nó ở mỗi micro-batch mà quên chia thì nó bị nhân lên theo số phần.

Điều kiện "mỗi mẫu độc lập" cũng dễ bị phá. BatchNorm lấy thống kê trên những mẫu đang có trong lượt forward, nên chạy từng phần nhỏ đã khác chạy cả batch, và gom gradient không ghép các thống kê ấy lại. [NM1](lesson:nm-statistics) sẽ tính một ví dụ cụ thể. Dropout và sai số làm tròn cũng khiến hai cách chạy lệch nhau chút ít.

Cho nên khi ai đó nói hai cách chạy "tương đương", hãy hỏi lại: khớp về công thức, khớp trong một sai số cho phép, hay khớp cả quỹ đạo huấn luyện?

## OP3.3 | Cắt trước hay gộp trước?

Thỉnh thoảng một batch lạ cho gradient lớn bất thường. Để mô hình khỏi bị đẩy đi quá xa, người ta cắt theo norm toàn cục (global-norm clipping): độ dài của gradient vượt ngưỡng $\tau>0$ thì co về đúng $\tau$, còn không thì để yên.

$$\operatorname{clip}_\tau(g)=g\cdot\min\!\left(1,\frac{\tau}{\lVert g\rVert_2}\right)$$

Vector $g=0$ thì giữ nguyên. Chữ "toàn cục" nghĩa là norm tính trên cả tập tham số đã chọn, kể cả khi chúng nằm rải trên nhiều máy. Phép co giữ nguyên hướng của gradient. Nhưng bước đi thật của tham số còn qua momentum, hệ số thích nghi và weight decay, nên có thể lệch hướng và dài hơn $\eta\tau$, với $\eta$ là learning rate.

F4 đã cho thấy đổi thứ tự gộp và cắt thì kết quả đổi, trên hai con số $2$ và $-1$. Với vector, chuyện còn rõ hơn. Cho hai micro-batch với $g_1=(3,0)$ và $g_2=(0,4)$, ngưỡng $\tau=1$.

- Gộp rồi cắt: trung bình là $(1{,}5;\,2)$, norm $2{,}5$, cắt xong được $(0{,}6;\,0{,}8)$.
- Cắt từng phần rồi gộp: hai vector thành $(1,0)$ và $(0,1)$, trung bình là $(0{,}5;\,0{,}5)$.

Hai kết quả khác cả độ dài lẫn hướng, vì cắt là phép phi tuyến: nó không đổi chỗ được với phép cộng. Nếu ý bạn là "cắt gradient của cả batch", hãy gộp và chia đúng mẫu số xong rồi mới cắt. Cắt từng phần là một thuật toán khác và nên được gọi đúng tên.

## OP3.4 | Loss bị nhân 8 thì ngưỡng cắt cũng lệch 8 lần

Ở độ chính xác thấp như FP16, gradient quá nhỏ sẽ bị làm tròn về $0$. AMP (huấn luyện với độ chính xác hỗn hợp) né chuyện này bằng một mẹo: nhân loss với hệ số $S$ trước khi backward, nhờ đó mọi gradient cũng to lên $S$ lần. Việc này do GradScaler lo. Còn autocast là cơ chế riêng, chọn kiểu số cho từng phép tính. Không phải công thức huấn luyện độ chính xác thấp nào cũng cần tới scaler.

Mẹo ấy để lại một món nợ: gradient trong bộ nhớ đang mang hệ số $S$, kể cả sau khi gom nhiều phần. Phải chia lại cho $S$ (unscale) thì ngưỡng cắt mới đúng nghĩa.

Lấy gradient thật $g=(3,4)$, $S=8$, ngưỡng $1$. Chia lại rồi cắt cho $(0{,}6;\,0{,}8)$. Bây giờ làm ngược: gradient đã nhân là $(24,32)$, cắt về norm $1$ được $(0{,}6;\,0{,}8)$, rồi mới chia $8$ thì còn $(0{,}075;\,0{,}1)$. Nhỏ hơn tám lần. Lý do nằm ở điều kiện cắt: $\lVert Sg\rVert>\tau$ cũng là $\lVert g\rVert>\tau/S$. Bạn tưởng ngưỡng là $1$, trong khi ngưỡng thật sự có hiệu lực là $1/8$.

Với Adam, lỗi này còn khó thấy hơn. OP2 cho biết nhân cả lịch sử gradient với một hằng số gần như không đổi bước đi, nên learning rate và độ dài bước trên log vẫn có vẻ bình thường. Thứ âm thầm mất đi là chênh lệch giữa các bước: ngưỡng quá thấp thì bước nào cũng bị cắt về cùng một độ dài, dù gradient gốc lớn hay nhỏ.

Các con số phải cùng đơn vị mới cộng được, nên cũng đừng để $S$ thay đổi giữa hai micro-batch của cùng một bước mà không hiệu chỉnh lại.

[[15 anim]]
% scene=allreduce id=anim-opt-training-step-2
[[/]]

## OP3.5 | Nhiều máy, thêm một mẫu số

Khi huấn luyện trên $R$ tiến trình song song (mỗi tiến trình gọi là một rank), DDP để mỗi rank tính gradient trên phần dữ liệu của mình rồi lấy **trung bình** trên các rank. Đây đúng là bài toán ở mục đầu, chỉ thay "micro-batch" bằng "máy": hai rank có $1$ và $3$ token, gradient trung bình $2$ và $6$, và ta lại nhận $4$ thay cho $5$.

Muốn có $5$, ta tính ngược từ đích. Gọi $S_r$ là tổng loss trên rank $r$ (đừng lẫn với hệ số $S$ ở mục trước) và $N$ là số token trên mọi rank. Đích là $\sum_r S_r/N$. DDP sẽ tự chia cho $R$, nên ta nhân bù trước: mỗi rank chạy backward trên $R\cdot S_r/N$. Kiểm tra với $R=2$, $N=4$: tổng gradient trên hai rank là $1\cdot2=2$ và $3\cdot6=18$. Sau khi nhân bù, chúng đóng góp $2\cdot2/4=1$ và $2\cdot18/4=9$, trung bình là $5$.

Cách bù này chỉ đúng khi phép gộp là lấy trung bình. Nếu framework hoặc hook của bạn lấy tổng thì hệ số phải khác. Rank không có token nào, hay norm toàn cục khi tham số bị chia mảnh, cũng cần xử lý riêng. Và tăng learning rate lên $R$ lần không sửa được một mẫu số sai.

## OP3.6 | Lịch learning rate đếm theo cái gì?

Mẫu số đã đúng, còn lại một con số nhân vào sau cùng là learning rate. Lịch cosine viết là "bước $t$ trên tổng $T$ bước". Nhưng bước nào? Bạn có thể đếm số lần cập nhật, số mẫu, số token hợp lệ hay một ngân sách khác. Khi gom gradient, các con số này tách nhau ngay: chạy $8$ micro-batch, gom $4$ phần một lần, thì dataloader đã đi $8$ bước còn optimizer mới cập nhật $2$ lần. Nếu $T$ tính theo lần cập nhật mà $t$ lại lấy từ dataloader, learning rate sẽ chạy hết lịch nhanh gấp bốn lần dự tính, và warmup cũng ngắn đi chừng ấy. Một con số learning rate chỉ có nghĩa khi đi kèm đồng hồ và nhóm tham số của nó.

Còn một tình huống nữa làm hai đồng hồ lệch nhau. Khi GradScaler thấy gradient có giá trị vô hạn hoặc NaN, nó có thể bỏ hẳn lần cập nhật đó. Lịch đếm các lần cập nhật thành công thì phải đứng yên, còn lịch đếm token đã dùng thì vẫn chạy. Chọn cách nào cũng được, miễn là bạn chọn có ý thức và đọc tài liệu đúng phiên bản thư viện.

Cũng đừng yên tâm quá sớm khi thấy loss hữu hạn. Một phép tính hỏng ở giữa đường, dù kết quả đã bị mask che đi, vẫn có thể sinh ra NaN lúc backward. [BP3](lesson:bp-autograd) sẽ chỉ ra vì sao.

## OP3.7 | Tắt máy hôm nay, mai chạy tiếp

Ở OP1.7, chỉ cần xóa $v$ sau bước một là bước hai đã đi khác. Một lần huấn luyện thật còn nhiều thứ để quên hơn. Để chạy tiếp như thể chưa từng dừng, bạn cần: tham số và buffer; các moment, nhóm tham số và bộ đếm của optimizer; trạng thái của scheduler và scaler; vị trí trong dữ liệu và trạng thái bộ sinh số ngẫu nhiên. Chỉ lưu trọng số vẫn ổn nếu bạn đem mô hình đi dùng hoặc bắt đầu một đợt huấn luyện mới, nhưng đó không phải là chạy tiếp.

Muốn kiểm tra, hãy cho cùng một batch chạy qua trước khi lưu và sau khi nạp lại, giữ nguyên chế độ train/eval và hạt giống ngẫu nhiên, rồi so kết quả trong một sai số định trước.

Với dự án của mình, bạn nên viết ra một trang gồm: loss, mask và số đếm, thứ tự gộp, unscale, cắt và cập nhật, cách xử lý gradient hỏng, đồng hồ của lịch, những gì nằm trong checkpoint. Có trang ấy, gặp một đường loss kỳ lạ bạn sẽ biết nên nghi chỗ nào trước.

[[25 code]]
.title OP3 · Bốn phép tính trong một bước huấn luyện
.prompt Trước khi mở lời giải, hãy tự tính: trung bình theo token của hai micro-batch, kết quả của hai thứ tự cắt, hậu quả khi cắt trước lúc chia lại cho $8$, và gradient sau khi DDP lấy trung bình. Rồi đổi số token từ $(1,3)$ thành $(2,2)$ và đoán xem hai cách lấy trung bình còn khác nhau không.
.explain Lab chỉ làm số học trên những vector rất ngắn để bạn soi từng chặng, chưa chạy AMP hay DDP thật. Hãy để ý dòng gần cuối: sau khi nhân bù $R$, trung bình của hai máy trở lại đúng $5$.
[[/]]

[[26 summary]]
.items
- Mẫu số và thứ tự gộp quyết định loss mà bạn thật sự tối ưu. Trung bình của các trung bình chỉ đúng khi các phần có cùng số token.
- Chia lại cho hệ số nhân loss trước, rồi mới cắt theo ngưỡng gốc. Hệ số ấy phải giữ nguyên trong suốt một lần gom.
- DDP lấy trung bình theo máy, còn lịch learning rate có thể đếm theo lần cập nhật hoặc theo token. Hãy ghi rõ mỗi con số đang chia cho gì và đếm cái gì.
[[/]]

[[27 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## OP3.8 | Nếu cả batch không còn token nào được chấm?

Trong RL, đôi khi mask loại hết token của một batch khỏi loss của actor (mô hình đang học). Loss actor bằng $0$, nhưng tham số vẫn có thể thay đổi: loss phụ như KL hay router vẫn tạo gradient, và weight decay vẫn kéo tham số nhỏ lại.

Bạn có thể chỉ bỏ số hạng của actor, bỏ luôn lượt backward, hoặc bỏ cả lần cập nhật. Cả ba đều in ra loss actor bằng $0$, nhưng để lại ba trạng thái khác nhau cho tham số và optimizer. Hãy chọn một, và nói rõ đồng hồ của lịch có tăng ở bước ấy hay không.

Mẫu số cũng cần nhất quán. Nếu bạn chia cho số token còn lại sau mask thì con số đó phải đi cùng tử số qua cả gom gradient lẫn gộp giữa các máy. Đổi mẫu số như vậy là đổi mục tiêu, đừng ghi trong báo cáo là "chỉ bỏ nhiễu". [TM2](lesson:tm-selection-bias) có ví dụ số và cho thấy ảnh hưởng của baseline. Bài đó còn nhắc một điều dễ quên: bỏ đóng góp trực tiếp của một token không làm xác suất của nó đứng yên, vì mọi token dùng chung tham số.

## OP3.9 | "30 bước" là 30 bước nào?

Khi AMP bỏ một lần cập nhật vì gradient hỏng, phần sinh câu trả lời và chấm điểm trước đó đã tốn thời gian máy rồi. Vì vậy hãy ghi riêng: số lần thử cập nhật, số lần thành công, số mẫu và token đã dùng, cùng learning rate theo đồng hồ đã chọn. Khi chạy tiếp từ checkpoint, các bộ đếm này phải khớp với scaler và optimizer.

Chuyện này rõ nhất ở những lần chạy ngắn. Nếu warmup dài 30 bước, phần lớn đợt huấn luyện có thể diễn ra khi learning rate chưa lên tới đích. Hai lần chạy cùng số bước nhưng khác learning rate, khác số lần dùng lại dữ liệu hay khác batch size thì chưa hề được học như nhau, và cũng chưa tốn máy như nhau.

[NE1](lesson:ne-efficiency) sẽ định nghĩa mức đích theo tổng chi phí đã bỏ ra, còn [Chương 8](lesson:nemotron) cho bạn đọc batch size và warmup trong đúng bối cảnh MOPD. Dù bạn đếm theo cái gì, hãy viết đơn vị ngay cạnh con số.

[[33 quiz]]
.qs
Q: Hai micro-batch có $1$ và $3$ token hợp lệ, gradient trung bình lần lượt là $2$ và $6$. Gradient trung bình theo token của cả batch là bao nhiêu?
A) $4$
B) $20$
*C) $5$
D) $8$
>A) $4$ là trung bình của hai trung bình: bạn đã cho hai phần nặng như nhau, dù phần sau có gấp ba số token.
>B) $20$ là tổng $1\cdot2+3\cdot6$, mới là tử số. Còn phải chia cho tổng số token hợp lệ $N=4$.
>D) Bạn đã cộng hai trung bình. Trung bình của từng phần phải nhân với số token của phần đó rồi chia cho tổng số token.
E: $(1\cdot2+3\cdot6)/4=5$. Con số $4$ là trung bình của hai trung bình, tức coi hai phần nặng như nhau. Chia loss mỗi phần cho số lần gom chỉ cho ra trung bình theo token khi các phần có cùng số token.
S: OP3.1

Q: Hai micro-batch cho $g_1=(3,0)$ và $g_2=(0,4)$, ngưỡng cắt $\tau=1$. Bạn muốn "cắt gradient của cả batch". Kết quả đúng là gì?
A) $(0{,}5;\,0{,}5)$
B) $(1;\,1)$
C) $(0{,}3;\,0{,}4)$
*D) $(0{,}6;\,0{,}8)$
>A) Bạn đã cắt từng phần rồi mới lấy trung bình. Cắt là phép phi tuyến, nên đổi thứ tự cho ra một thuật toán khác.
>B) Bạn đã cắt từng phần rồi cộng, chưa chia cho số phần. Cả thứ tự lẫn mẫu số đều lệch.
>C) Bạn đã cắt tổng $(3,4)$ rồi mới chia 2. Phải chia đúng mẫu số trước, rồi mới cắt.
E: Gộp và chia đúng mẫu số trước: trung bình là $(1{,}5;\,2)$, norm $2{,}5$, chia cho $2{,}5$ được $(0{,}6;\,0{,}8)$. Cắt từng phần rồi gộp cho $(0{,}5;\,0{,}5)$, khác cả độ dài lẫn hướng.
S: OP3.3

Q: Loss được nhân $S=8$. Bạn quên unscale, cắt gradient ở ngưỡng $1$, rồi mới chia $8$. Tính theo gradient thật, ngưỡng đang có hiệu lực là bao nhiêu?
*A) $1/8$
B) $1$
C) $8$
D) $1/64$
>B) Ngưỡng $1$ được áp lên gradient đang mang hệ số $8$, không phải gradient thật. Chia $8$ sau đó kéo luôn ngưỡng xuống.
>C) Bạn đã đảo chiều. Gradient bị phóng to nên cắt ở $1$ là cắt chặt hơn, không phải lỏng hơn.
>D) Bạn đã chia cho $8$ hai lần. Hệ số $S$ chỉ nằm trong gradient một lần, nên ngưỡng chỉ lệch đúng $8$ lần.
E: Ngưỡng $1$ đang áp lên gradient đã phóng to $8$ lần. Quy về đơn vị gốc, nó chỉ cho phép norm tối đa $1/8$: với $g=(3,4)$ bạn nhận $(0{,}075;\,0{,}1)$ thay vì $(0{,}6;\,0{,}8)$.
S: OP3.4

Q: DDP lấy trung bình gradient trên $R$ rank. Bạn muốn gradient của tổng loss chia cho tổng số token $N$ trên mọi rank. Mỗi rank nên backward trên đại lượng nào?
A) $S_r/N$, vì đó đúng là phần của rank trong đích
*B) $R\cdot S_r/N$, để bù phép chia $R$ của DDP
C) $S_r/N_r$, tức trung bình riêng trên từng rank
D) $S_r/N_r$, rồi tăng learning rate lên $R$ lần
>A) Phần đó đúng, nhưng DDP còn chia tổng cho $R$. Kết quả nhỏ hơn đích $R$ lần.
>C) Đó là trung bình của các trung bình: với hai rank có $1$ và $3$ token, bạn nhận $4$ thay vì $5$.
>D) Learning rate nhân đều mọi rank, nên không đổi được trọng số giữa chúng. Mẫu số sai vẫn sai.
E: DDP chia tổng cho $R$, nên nhân trước với $R$ sẽ triệt tiêu phép chia ấy và để lại đúng $\sum_r S_r/N$. Với $R=2$, $N=4$, hai rank góp $1$ và $9$, trung bình là $5$. Cách bù này chỉ đúng khi phép gộp là lấy trung bình.
S: OP3.5
[[/]]
