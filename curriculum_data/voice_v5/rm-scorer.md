@lesson rm-scorer | RM1 | Reward Model từ Input tới Scalar: Head, Pooling, Gradient & Centering
@sig frameworkmap.meaning.h3.p.p.formula.p.anim.conceptlab.h3.p.p.p.h3.p.formula.p.h3.p.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Reward model: từ một câu trả lời tới một con số
@short
Reward model chấm điểm ra sao
@lede
Đưa vào một đoạn văn dài, lấy ra đúng một con số. Con số ấy được đọc ở vị trí nào trong câu, học từ đâu mà có, và vì sao điểm 7 đứng một mình lại chẳng nói lên điều gì?
@studio
- Kể lại cho một bạn chưa học bài này: câu trả lời đi qua những bước nào để thành một điểm số, và hàm sigmoid xuất hiện ở bước nào?
- Tự suy gradient của loss theo $w$ và $b$ từ đầu. Sau đó tính vị trí token hợp lệ cuối khi padding nằm bên phải và khi nằm bên trái, rồi so hai cách đưa điểm về quanh 0.
- Bạn nhận một reward model từ nhóm khác. Hãy viết bản mô tả cách chấm mà bạn cần họ điền: tokenizer, chat template, EOS, position ID, vị trí đọc điểm, cách xử lý câu rỗng hoặc bị cắt, và phiên bản mã nguồn.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why Ở HF2, điểm $r$ được cho sẵn. Bài này mở nắp chiếc hộp tạo ra điểm đó: transformer, vị trí đọc điểm, lớp head, rồi gradient chảy ngược về. Phần lớn lỗi khó thấy của reward model nằm ở những chi tiết này.
.learn
- Phân biệt điểm số không bị chặn của từng câu với hàm sigmoid đặt trên hiệu hai điểm.
- Tìm đúng token hợp lệ cuối dù padding ở bên trái hay bên phải, và xử lý EOS hoặc câu bị cắt.
- Suy gradient của lớp head và giải thích vì sao bias chung biến mất.
- Tách ba việc hay bị gọi chung một tên: dời điểm sau khi huấn luyện, phạt tổng điểm của cặp, và đổi thang điểm.
.pre HF2 về loss Bradley–Terry; B7 về quy tắc chuỗi; SF2 về token và mặt nạ.
.next RM2 bàn về likelihood cho từng loại nhãn; RM3 bàn về hiệu chuẩn và cách gộp nhiều reward model.
[[/]]

Ở [HF2](lesson:hf-reward) ta đã có mô hình Bradley–Terry: cho hai điểm số, tính được xác suất câu này được thích hơn câu kia, rồi suy gradient theo hai điểm ấy. Nhưng hai điểm số đó từ đâu ra? Hôm nay ta lần ngược về tận đoạn văn đầu vào.

## RM1.1 | Từ đoạn văn tới một con số

Reward model là một mô hình học đoán theo nhãn của người chấm. Nó khác actor, vốn dự đoán token tiếp theo, và khác critic, vốn dự đoán tổng phần thưởng sẽ nhận về sau. Việc của nó gọn hơn: đọc prompt $x$ cùng câu trả lời $y$ rồi cho một điểm.

Cách làm phổ biến là mượn một transformer có sẵn. Transformer đọc cả chuỗi và tạo ra một vector ẩn cho mỗi token, gọi là $h_1,\ldots,h_T$. Ta chọn một vị trí $\kappa$ đã thống nhất trước, lấy vector $h_\kappa$ ở đó, nhân vô hướng với vector trọng số $w$ rồi cộng bias $b$. Lớp nhỏ biến vector thành số này gọi là head. Mô hình ngôn ngữ cũng có một head ở đúng chỗ ấy, chỉ khác là nó trả ra một logit cho mỗi token trong từ điển, còn head của ta trả ra đúng một số.

[[5 formula]]
% công thức (giữ nguyên): r_\phi(x,y)=w^\top h_\kappa(x,y)+b,\qquad p_\phi(W\succ L|x)=\sigma(r_W-r_L)
.cap Vế trái: điểm của một câu là một phép nhân vô hướng cộng bias. Vế phải: xác suất câu $W$ được thích hơn câu $L$ chỉ xuất hiện sau khi lấy hiệu hai điểm.
[[/]]

Bạn có thể thắc mắc: sao không cho điểm qua sigmoid luôn để nó nằm gọn trong $[0,1]$? Ta thử xem. Nếu mỗi điểm đều thuộc $[0,1]$ thì hiệu hai điểm chỉ còn trong $[-1,1]$. Đưa hiệu ấy qua sigmoid lần nữa, xác suất chỉ chạy từ $\sigma(-1)\approx0{,}269$ tới $\sigma(1)\approx0{,}731$. Giả sử hỏi đi hỏi lại nhiều lần và câu $W$ thắng 90% số lần, mô hình này không có cách nào nói ra được con số $0{,}9$.

Vì vậy head cứ để điểm tự do trên cả trục số, còn sigmoid chỉ đặt lên **hiệu** của hai điểm. Vẫn có thể thiết kế một reward bị chặn, miễn là đổi likelihood hoặc thang điểm cho khớp. Đổi lại sự tự do ấy, điểm của một câu đứng riêng chưa phải xác suất và cũng chưa có đơn vị gì. Điểm 7 chỉ có nghĩa khi đặt cạnh điểm của một câu khác cho cùng prompt.

[[7 anim]]
% scene=btpair id=anim-rm-scorer-1
.lens Xác suất thắng chỉ nhìn hiệu điểm. Cộng cùng một số vào cả ba câu thì không xác suất nào đổi; ở bản 3D bạn tự kéo thử được điều đó.
[[/]]

[[8 conceptlab]]
% model=bradley id=rm-scorer-lab-1
.lens Cộng cùng một lượng vào cả hai điểm. Trước khi kéo, hãy đoán xác suất sẽ đổi hay không, rồi giải thích bằng công thức hiệu.
[[/]]

## RM1.2 | Đọc điểm ở token nào?

Công thức trên có một chữ dễ bị lướt qua: $\kappa$. Đó có thể là token EOS (dấu kết thúc câu trả lời), là token hợp lệ cuối cùng, hay một cách gộp khác. Chọn sai một ô thì mã vẫn chạy, loss vẫn giảm, còn điểm lại đọc từ một chỗ vô nghĩa.

Lấy một câu có 2 token thật và 2 ô padding, tức các ô độn cho đủ độ dài batch. Giá trị ẩn của bốn ô là $[2;3;99;99]$, mặt nạ là $[1;1;0;0]$, với $1$ đánh dấu token thật. Cho $w=1$, $b=0$. Điểm đúng là $3$. Ai lấy luôn cột cuối cùng sẽ nhận về $99$, giá trị của một ô độn.

Cách sửa hay gặp là lấy số token thật trừ đi 1: $2-1=1$, đúng vị trí (đếm từ 0) của số $3$. Bây giờ đẩy padding sang trái, giá trị $[99;99;2;3]$, mặt nạ $[0;0;1;1]$. Công thức ấy vẫn cho vị trí $1$ và trúng ngay $99$. Cách đúng cho cả hai trường hợp là lấy **chỉ số lớn nhất có mặt nạ bằng 1**, ở đây là $3$. Nếu mặt nạ toàn số 0 thì đừng đoán, hãy báo lỗi hoặc có quy ước riêng.

Tìm đúng ô mới là một nửa công việc. Vector ẩn ở ô ấy được tính từ các ô khác, nên muốn điểm không đổi khi thêm padding, transformer còn phải che đúng các ô độn trong attention và đánh số vị trí (position ID) nhất quán.

EOS là chỗ dễ vấp tiếp theo. Nhiều tokenizer dùng chung một ID cho PAD và EOS. Nếu bạn tạo mặt nạ bằng cách loại mọi ô có ID của PAD, dấu kết thúc thật cũng bị xóa theo. Cái bẫy này bạn đã gặp ở [SF2](lesson:sft-data): ở đó mô hình học xong thì viết mãi không dừng, còn ở đây điểm bị đọc sớm một ô, trước khi mô hình thấy câu trả lời đã khép lại. Hãy kiểm xem EOS do chat template thêm vào hay do bước tiền xử lý thêm vào, để không thêm hai lần.

Còn câu bị cắt vì hết giới hạn độ dài thì sao? Token cuối của nó chỉ là chỗ dao cắt xuống, không mang nghĩa "đã trả lời xong". Tệ hơn nữa, phần bị bỏ có thể chính là chỗ sai khiến người chấm loại câu đó. Giữ nhãn cũ cho đoạn văn đã cắt nghĩa là bạn đang dạy mô hình một điều người chấm chưa từng nói.

## RM1.3 | Một cặp câu dạy cho head điều gì?

Điểm đã đọc đúng chỗ, giờ xem nó được sửa ra sao. Đặt $d=r_W-r_L$, trong đó $W$ là câu được chọn. Loss của một cặp vẫn là $-\log\sigma(d)$ như ở HF2, viết gọn thành $\ell=\operatorname{softplus}(-d)$. Đạo hàm theo hiệu điểm là xác suất dự đoán trừ 1, tức $\partial\ell/\partial d=\sigma(d)-1=-\sigma(-d)$. Mô hình càng chắc câu $W$ thắng thì con số này càng gần 0, và cặp ấy càng ít dạy thêm điều gì.

Muốn đi tiếp từ $d$ về $w$ và $b$, ta viết $d$ theo chúng. Hai câu dùng chung một head nên $d=w^\top(h_W-h_L)+(b-b)$. Phần $b$ tự khử, còn đạo hàm của $d$ theo $w$ là $h_W-h_L$. Nhân hai đạo hàm theo quy tắc chuỗi:

[[15 formula]]
% công thức (giữ nguyên): \nabla_w\ell=-\sigma(-d)(h_W-h_L),\qquad \frac{\partial\ell}{\partial b}=0
.cap Head chỉ học từ chỗ hai câu **khác nhau**. Bias chung nằm trong cả hai điểm nên không nhận tín hiệu nào.
[[/]]

Thay số thử: $h_W=2$, $h_L=1$, $w=0$, $b=7$. Cả hai câu cùng được 7 điểm, $d=0$, loss bằng $\ln2$. Gradient theo $w$ là $-\sigma(0)\times(2-1)=-0{,}5$, nên bước cập nhật sẽ tăng $w$ và kéo điểm câu $W$ lên cao hơn. Gradient theo $b$ bằng 0, dù $b$ đang lớn cỡ nào. Softmax cũng có đúng tính này: cộng cùng một số vào mọi logit thì phân phối đứng yên ([SD3](lesson:sd-transforms)). Bradley–Terry là một softmax trên hai câu, nên nó thừa hưởng luôn.

Nếu transformer phía dưới cũng được huấn luyện, gradient còn chảy tiếp qua $h_W$ và $h_L$. Đóng băng transformer rồi chỉ học head thì nhẹ, nhưng mô hình chỉ được phép dùng những đặc trưng có sẵn. Huấn luyện toàn bộ hay dùng LoRA sẽ cho những mô hình khác, nên hãy ghi rõ bạn chọn cách nào.

Khi một prompt có nhiều câu trả lời, mỗi câu có thể góp mặt trong nhiều cặp. Bạn chỉ cần chấm mỗi câu một lần rồi dùng lại điểm cho các cặp, cộng gradient theo đúng trọng số. Điều phải giữ chặt là câu nào đi với câu nào. Ghép nhầm câu thắng của prompt này với câu thua của prompt khác thì kích thước tensor vẫn khớp, nên chương trình chạy êm mà không báo lỗi.

## RM1.4 | Ba thao tác cùng mang tiếng là "đưa điểm về 0"

Vì $b$ không nhận tín hiệu, điểm của một reward model có thể trôi tới bất kỳ đâu. Người ta thường muốn kéo nó về quanh 0. Có ba cách làm trông giống nhau nhưng để lại hậu quả rất khác.

Cách thứ nhất là dời điểm **sau khi** huấn luyện: trừ mọi điểm cho cùng một số $c$. Log dễ đọc hơn, mọi hiệu điểm giữ nguyên, nên mọi xác suất cũng giữ nguyên. InstructGPT làm một bước như vậy trước khi chạy RL, chọn $c$ sao cho điểm trung bình của các câu mẫu do người viết bằng 0. Đừng đọc số 0 ấy thành ranh giới đúng sai. Đổi bộ câu mẫu thì $c$ đổi, trong khi mô hình vẫn thích đúng những câu cũ.

Cách thứ hai là phạt **trong lúc** huấn luyện, chẳng hạn cộng $\alpha(r_W+r_L)^2$ vào loss. Viết hai điểm thành $m+d/2$ và $m-d/2$, với $m$ là điểm giữa. Chẳng hạn $5$ và $3$ là $4+1$ và $4-1$: $d=2$ nói câu nào thắng bao xa, $m=4$ nói cả cặp đang nằm cao hay thấp trên trục số. Tổng của chúng là $2m$, nên phần phạt bằng $4\alpha m^2$ và đạo hàm theo $m$ là $8\alpha m$. Lực này kéo điểm giữa của từng cặp về 0. Khi các câu dùng chung đặc trưng và nằm trong nhiều cặp, lực ấy có thể lan sang cả các hiệu điểm.

Phạt từng cặp cũng khác với phạt trung bình của cả batch. Lấy hai cặp có điểm giữa là $+1$ và $-1$. Trung bình cả batch bằng 0, nên phạt trung bình chẳng thấy gì. Phạt từng cặp thì vẫn dương, vì mỗi cặp đều đang lệch khỏi 0.

Cách thứ ba là chia điểm cho độ lệch chuẩn. Lần này hiệu điểm đổi, xác suất Bradley–Terry đổi, và nếu điểm được đưa vào RL thì cán cân giữa reward và KL cũng đổi theo. Nếu bạn chỉ muốn xác suất báo ra đáng tin hơn, hãy dùng một nhiệt độ riêng cho việc đó, như HF2 đã gợi ý. Nếu muốn đổi thang reward mà vẫn giữ nghiệm tối ưu của bài toán reward trừ KL, hệ số $\beta$ đứng trước KL phải được nhân theo cùng tỉ lệ; [HF3](lesson:hf-objective) sẽ cho thấy vì sao.

## RM1.5 | Đối chiếu với một trainer thật

Lý thuyết trên nằm ở đâu trong mã? Ta mở `RewardTrainer` của TRL, ở đúng phiên bản được dẫn trong phần nguồn. Trainer này yêu cầu mô hình phân loại chuỗi có một đầu ra. Nó xếp toàn bộ câu được chọn trước, toàn bộ câu bị loại sau, kèm attention mask. Khi tính loss, nó cắt dãy điểm làm hai nửa rồi lấy hiệu từng đôi. Có hai tùy chọn thêm: một biên cộng vào hiệu điểm, và phần phạt bình phương tổng điểm của cặp mà ta vừa gặp ở RM1.4.

Đọc trainer thôi thì chưa biết điểm lấy ở token nào, vì chỗ đó nằm trong lớp mô hình. Ở phiên bản này, dữ liệu thô không phải hội thoại được thêm EOS, dữ liệu hội thoại được áp chat template, còn cặp vượt `max_length` bị loại chứ không bị cắt. Đây là những gì đọc được từ mã, chưa chạy thử trên từng họ mô hình. Bản phát hành khác, hay dữ liệu đã tách token sẵn, có thể đi đường khác.

Vì thế, trước khi dùng một reward model, bạn nên viết ra được cả chuỗi: văn bản, token, mặt nạ, vị trí đọc điểm, điểm số, loss của cặp. Kèm theo là phiên bản của transformer và head, cùng một ca câu rỗng và một ca câu bị cắt được xử lý rõ ràng. Lab dưới đây tập ba mắt xích trong chuỗi ấy.

[[24 code]]
.title RM1 · Tìm đúng token, tính gradient của head
.prompt Tính tay trước ba việc: điểm đọc được khi padding ở bên phải và bên trái; loss cùng gradient khi $h_W=2$, $h_L=1$, $w=0$, $b=7$; hai kiểu phạt với điểm giữa $+1$ và $-1$, $\alpha=0{,}1$. Sau đó đổi $b$ thành một số bất kỳ và đoán xem dòng nào thay đổi.
.explain Kết quả in ra: điểm $3$ ở cả hai kiểu padding, loss $\ln2$, gradient $-0{,}5$ và $0$. Phạt từng cặp bằng $0{,}4$, còn phạt trung bình cả batch bằng $0$. Giá trị ẩn được cho sẵn nên lab chỉ kiểm phép tìm vị trí và phép đạo hàm, chưa kiểm một transformer thật.
[[/]]

## RM1.6 | Khi "dài hơn" bị học thành "tốt hơn"

Mọi chi tiết kỹ thuật đã đúng, reward model vẫn có thể học nhầm. Giả sử trong mọi cặp huấn luyện, câu được thích vừa tốt hơn 1 đơn vị vừa dài hơn 1 đơn vị. Mô hình chấm $r=w_1\times\text{chất lượng}+w_2\times\text{độ dài}$. Với mỗi cặp, hiệu điểm luôn là $w_1+w_2$, nên dữ liệu chỉ nhìn thấy tổng này. Ba nghiệm $(1,0)$, $(0,1)$ và $(0{,}5;\,0{,}5)$ khớp dữ liệu y như nhau, và bạn **không có cách nào** biết nghiệm nào đúng nếu chỉ nhìn vào dữ liệu ấy.

Thử nghiệm $(0{,}5;\,0{,}5)$ trên một cặp lạ: một câu dài dòng, chất lượng kém hơn 1 đơn vị nhưng dài hơn 3 đơn vị. Hiệu điểm của nó so với câu tốt là $-0{,}5+1{,}5=+1$. Câu kém thắng. Đáng ngại là tập kiểm tra giữ riêng vẫn báo đúng 100%, vì tập đó được lấy cùng cách nên câu tốt trong đó cũng luôn dài hơn.

Muốn phát hiện, hãy tự tạo những cặp phá vỡ mối liên hệ: câu ngắn mà tốt đấu với câu dài mà kém, hoặc một câu đấu với chính nó cộng thêm vài đoạn lặp vô ích. Cách sửa tốt nhất cũng là đưa những cặp như vậy vào dữ liệu huấn luyện. Phạt độ dài ở cuối chỉ chặn được một đường tắt bạn đã biết. Đường tắt kế tiếp có thể là định dạng đẹp, giọng văn tự tin, hay danh sách gạch đầu dòng.

:::far Một hệ phương trình thiếu hạng
Xếp hiệu đặc trưng của các cặp thành ma trận, mỗi cặp một hàng $(1;\,1)$. Hai cột giống hệt nhau nên hạng chỉ bằng 1, và hướng $(1;\,-1)$ nằm trong hạt nhân ([LA1](lesson:la-spaces)): chuyển trọng số từ chất lượng sang độ dài mà mọi dự đoán trên dữ liệu vẫn y nguyên. [LA2](lesson:la-projection) gặp đúng cảnh này ở dạng nhẹ hơn, khi hai cột chỉ gần giống nhau. Những cặp phá mối liên hệ chính là hàng mới nâng hạng lên 2.
:::

[[29 summary]]
.items
- Head cho ra một số thực tự do. Sigmoid chỉ đặt lên hiệu hai điểm, để đổi hiệu ấy thành xác suất.
- Vị trí đọc điểm, chat template, mặt nạ và position ID đều là một phần của reward model. Đổi một thứ là đổi mô hình chấm.
- Dời mọi điểm đi cùng một lượng thì vô hại với so sánh. Phạt trong lúc huấn luyện hay chia cho độ lệch chuẩn thì đổi điều mô hình học.
[[/]]

[[30 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[31 quiz]]
.qs
Q: Một bạn cho mỗi điểm qua sigmoid để nó nằm trong $[0,1]$, rồi vẫn dùng $\sigma(r_A-r_B)$ làm xác suất. Người chấm chọn câu $A$ trong $90\%$ số lần. Mô hình này có khớp được con số $0{,}9$ không?
A) Có, vì sigmoid của hiệu điểm phủ hết khoảng $(0,1)$
*B) Không, vì hiệu điểm bị nhốt trong $[-1,1]$, trần là $0{,}731$
C) Có, nếu huấn luyện đủ lâu để hai điểm chạm hẳn 1 và 0
D) Có, chỉ cần cho sigmoid ở mỗi điểm dốc hơn nữa
>A) Sigmoid phủ $(0,1)$ khi đầu vào chạy trên cả trục số. Ở đây đầu vào là hiệu của hai số trong $[0,1]$, chỉ chạy từ $-1$ tới $1$.
>C) Dù hai điểm chạm hẳn 1 và 0, hiệu cũng chỉ bằng 1, và $\sigma(1)\approx0{,}731$. Huấn luyện lâu bao nhiêu cũng không vượt được trần này.
>D) Sigmoid dốc hơn vẫn chỉ cho điểm trong $[0,1]$. Hiệu vẫn nằm trong $[-1,1]$, nên xác suất vẫn không vượt $0{,}731$.
E: Mỗi điểm thuộc $[0,1]$ nên hiệu thuộc $[-1,1]$, và $\sigma(r_A-r_B)$ chỉ chạy từ $0{,}269$ tới $0{,}731$. Con số $0{,}9$ nằm ngoài tầm với dù huấn luyện bao lâu. Vì thế head để điểm tự do, còn sigmoid chỉ đặt lên hiệu.
S: RM1.1

Q: Padding nằm bên trái, mặt nạ là $[0,0,0,1,1,1]$. Đếm từ 0, điểm phải được đọc ở vị trí nào?
A) $2$
B) $3$
*C) $5$
D) $6$
>A) Bạn đã lấy số token thật trừ 1. Cách đó chỉ đúng khi padding nằm bên phải; ở đây vị trí 2 là một ô độn.
>B) Vị trí 3 là token thật đầu tiên. Điểm được đọc ở token thật cuối cùng, khi mô hình đã thấy hết câu.
>D) Chuỗi có 6 ô, đếm từ 0 thì ô cuối là vị trí 5. Số 6 là độ dài, không phải một chỉ số.
E: Lấy chỉ số lớn nhất có mặt nạ bằng 1, ở đây là 5. Cách "đếm số token rồi trừ 1" cho ra 2, rơi đúng vào một ô độn, vì nó ngầm cho rằng token thật nằm liền nhau từ vị trí 0.
S: RM1.2

Q: Cho $h_W=2$, $h_L=1$, $w=0$, $b=7$, câu $W$ được chọn. Gradient của loss theo $w$ và theo $b$ là bao nhiêu?
*A) $-0{,}5$ và $0$
B) $+0{,}5$ và $0$
C) $-0{,}5$ và $-0{,}5$
D) $0$ và $0$
>B) Bạn đã mất dấu trừ. Loss là $\operatorname{softplus}(-d)$, nên $\partial\ell/\partial d=-\sigma(-d)=-0{,}5$. Gradient âm thì bước cập nhật tăng $w$.
>C) Bạn chỉ cộng $b$ vào một điểm. Hai câu dùng chung head nên $b$ có mặt trong cả $r_W$ lẫn $r_L$ và tự khử trong $d$.
>D) Hai điểm bằng nhau thì loss là $\ln2$, chưa phải nhỏ nhất. Đạo hàm theo $d$ là $-\sigma(0)=-0{,}5$, khác 0.
E: Hai điểm bằng nhau nên $d=0$ và $\partial\ell/\partial d=-\sigma(0)=-0{,}5$. Nhân với $h_W-h_L=1$ được $-0{,}5$ cho $w$. Bias có mặt trong cả hai điểm nên bị khử khi lấy hiệu, gradient của nó bằng 0 dù $b$ lớn cỡ nào.
S: RM1.3

Q: Hai cặp có điểm giữa $m=+2$ và $m=-2$, với $\alpha=0{,}1$. Tính $\alpha$ nhân bình phương của trung bình $r_W+r_L$ trên cả batch, rồi tính trung bình của $\alpha(r_W+r_L)^2$ trên từng cặp.
A) $0$ và $0{,}4$
B) $1{,}6$ và $1{,}6$
C) $0$ và $0$
*D) $0$ và $1{,}6$
>A) Bạn đã bình phương điểm giữa $m$. Phạt đặt lên tổng $r_W+r_L=2m$, nên mỗi cặp đóng góp $\alpha(2m)^2=4\alpha m^2=1{,}6$.
>B) Với cách đầu, ta lấy trung bình trước rồi mới bình phương. Tổng của hai cặp là $+4$ và $-4$, triệt tiêu nhau, nên con số này bằng 0.
>C) Phạt từng cặp bình phương trước khi lấy trung bình, nên $+4$ và $-4$ không triệt tiêu. Mỗi cặp vẫn bị phạt vì đang lệch khỏi 0.
E: Trung bình $r_W+r_L$ của batch là 0, nên cách đầu cho 0. Phạt từng cặp: mỗi cặp có $r_W+r_L=2m=\pm4$, bình phương được 16, nhân $\alpha$ được $1{,}6$, trung bình hai cặp vẫn là $1{,}6$. Phạt trên batch chỉ thấy độ lệch chung, phạt từng cặp thấy độ lệch của từng cặp.
S: RM1.4

Q: Trong mọi cặp huấn luyện, câu tốt hơn cũng là câu dài hơn. Tập giữ riêng lấy cùng cách đạt $100\%$. Bạn kết luận được gì?
A) Mô hình đã học đúng chất lượng, vì tập giữ riêng đạt $100\%$
B) Độ dài không quan trọng, vì nó luôn đi cùng chất lượng
C) Mô hình chấm theo độ dài, vì độ dài dễ học hơn chất lượng
*D) Chưa biết mô hình dựa vào chất lượng hay vào độ dài
>A) Tập giữ riêng mang cùng mối liên hệ giữa độ dài và chất lượng, nên mô hình dựa vào độ dài cũng đạt $100\%$. Con số ấy không tách được hai khả năng.
>B) Độ dài chỉ đi cùng chất lượng trong dữ liệu này. Gặp câu dài mà kém, mô hình dựa vào độ dài sẽ chấm sai ngay.
>C) Đó là một khả năng, nhưng chưa có gì để khẳng định. Nghiệm $(1,0)$ chỉ dựa vào chất lượng cũng khớp dữ liệu y như vậy.
E: Trong dữ liệu này hiệu điểm luôn là $w_1+w_2$, nên mọi bộ trọng số có tổng dương đều đạt $100\%$, kể cả bộ dựa hẳn vào độ dài. Tập giữ riêng lấy cùng cách cũng mang mối liên hệ ấy. Chỉ những cặp phá mối liên hệ, như câu ngắn mà tốt đấu câu dài mà kém, mới phân biệt được.
S: RM1.6
[[/]]
