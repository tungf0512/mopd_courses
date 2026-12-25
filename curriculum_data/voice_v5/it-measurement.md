@lesson it-measurement | IT9 | Đo Entropy, Cross-Entropy và KL: Estimators, Log-space, Reductions & Dynamics
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.p.h3.p.h3.p.p.p.code.summary.reflist.h3.p.p.quiz
@title
Con số entropy trên màn hình đang đo cái gì?
@short
Đo entropy và KL cho đúng
@lede
Bảng theo dõi báo entropy bằng 0,69. Con số ấy được cộng chính xác, được ước lượng từ mẫu, hay chỉ sinh ra vì ta trộn nhiều prompt vào nhau? Bài này tập cho bạn hỏi đúng câu trước khi tin một con số.
@studio
- Một bảng theo dõi có dòng "entropy". Bạn sẽ hỏi những câu nào để biết nó là entropy theo từng prefix, surprisal của token đã sinh, entropy của histogram, hay entropy của hỗn hợp?
- Tự tính lại bốn kết quả của bài: entropy kỳ vọng từ hai lần tung xu, khoảng cách $\ln2$ của hỗn hợp, các cách chia khi lấy trung bình KL, và hai tốc độ đổi entropy trái dấu khi tăng từng logit.
- Viết phần "cách đo" cho một báo cáo entropy hoặc KL của bạn: phân phối nào, điều kiện trên gì, cơ số log, tính chính xác hay lấy mẫu, xử lý xác suất 0, kiểu số, hàm thư viện, cách lấy trung bình, và con số ấy chưa nói được điều gì.
@body

[[0 meaning]]
.why Entropy, cross-entropy và KL xuất hiện trong gần như mọi bảng theo dõi huấn luyện, nhưng cùng một cái tên có thể ứng với nhiều phép tính khác nhau. Học xong bài này, bạn biết con số trước mặt được tính chính xác hay ước lượng, và nó thay đổi vì mô hình đổi hay vì cách đo đổi.
.learn
- Phân biệt surprisal của một token, entropy tính chính xác theo từng prefix, và entropy tính từ histogram.
- Tính được độ lệch của entropy từ mẫu nhỏ và khoảng cách sinh ra khi trộn nhiều phân phối.
- Tính trong không gian log an toàn, và gọi `KLDivLoss` đúng chiều, đúng cách lấy trung bình.
- Suy ra khi nào một bước cập nhật làm entropy tăng hoặc giảm, rồi ghi lại cách đo đủ rõ để người khác tính lại được.
.pre Cả chặng IT1 đến IT8, nhất là IT1 (độ bất ngờ và entropy), IT2 (thông tin tương hỗ), IT4 (khi nào KL vô hạn) và IT8 (prefix do ai sinh). SD3, SD8, PG4 và U4 sẽ dùng lại các phép đo này.
.next RM3 về độ bất định của reward model, U4 về entropy thay đổi khi huấn luyện, và phần viết báo cáo cho dự án của bạn.
[[/]]

## IT9.1 | Bốn thứ khác nhau cùng mang tên "entropy"

Giả sử mô hình vừa đọc xong đoạn mở đầu $h$ và cho ra phân phối của token tiếp theo, $p(\cdot\mid h)$. IT8 gọi $h$ là tiền tố; trên các bảng theo dõi người ta quen viết prefix, nên từ đây ta dùng chữ ấy. Tại một prefix như vậy, có ít nhất bốn con số mà người ta đều gọi là entropy.

Con số thứ nhất là entropy đúng nghĩa của phân phối ấy, $H(p)$. Khi có đủ xác suất của cả bộ từ vựng, ta chỉ việc cộng hết lại. Con số thứ hai là độ bất ngờ (surprisal, như ở IT1) của một token đã sinh, $-\log p(a\mid h)$. Nó ngẫu nhiên, vì token $a$ là ngẫu nhiên; nếu $a$ thật sự được lấy mẫu từ $p$ thì trung bình của nó đúng bằng $H(p)$.

Con số thứ ba tính từ mẫu theo cách khác: đếm tần suất qua nhiều lần sinh để có histogram $\hat p$, rồi lấy $H(\hat p)$. Đây gọi là ước lượng plug-in. Con số thứ tư là entropy của phân phối **trung bình** qua nhiều prefix.

Vì vậy, thấy một hàm tên `entropy` trong mã thì hãy xem nó nhận vào xác suất, logit, số đếm hay nhãn, dùng cơ số log nào, và lấy trung bình trên những vị trí nào. Kể cả khi tổng trên bộ từ vựng là chính xác, các prompt và prefix vẫn chỉ là một mẫu, và lúc triển khai mô hình có thể gặp những prompt khác hẳn.

[[4 anim]]
% scene=runmean id=anim-it-measurement-1
.lens Hình vẽ dùng đồng xu, nhưng trung bình các surprisal cũng chạy về entropy thật theo đúng kiểu này: ít mẫu thì lắc mạnh, thêm mẫu thì yên dần. Hãy xem cần bao nhiêu mẫu để sai số giảm một nửa.
[[/]]

[[5 conceptlab]]
% model=importance id=it-measurement-lab-1
.lens Cho phân phối sinh dữ liệu và phân phối đích lệch nhau dần. Trọng số importance vẫn sửa được kỳ vọng, nhưng hãy xem nó dồn vào bao nhiêu mẫu.
[[/]]

## IT9.2 | Hai lần tung xu là đủ để thấy độ lệch

Ta thử ước lượng plug-in trên ví dụ nhỏ nhất có thể: một đồng xu cân bằng, tung $n=2$ lần. Entropy thật của nó là 1 bit.

Có bốn kết quả AA, AB, BA, BB, mỗi kết quả có xác suất $1/4$. Với AA hoặc BB, histogram chỉ có một mặt nên entropy tính ra bằng 0. Với AB hoặc BA, histogram là nửa nọ nửa kia nên entropy bằng 1 bit. Lấy trung bình:

$$\mathbb{E}[H(\hat p)]=\tfrac14(0+1+1+0)=\tfrac12\ \text{bit}$$

Ta chỉ thấy được một nửa entropy thật, dù từng tần suất trong histogram đều không lệch. Lý do nằm ở hình dạng của hàm: $\mathbb{E}[\hat p]=p$, nhưng entropy là hàm lõm, nên trung bình của entropy không vượt quá entropy của trung bình, $\mathbb{E}[H(\hat p)]\le H(p)$. Đây vẫn là bất đẳng thức Jensen đã cho ta KL không âm ở IT4, lần này áp cho entropy thay vì cho hàm log. Nó đúng khi các mẫu độc lập và cùng rút từ một phân phối cố định trên tập hữu hạn. Nếu $p$ đổi theo từng lần rút mà ta vẫn gộp chung thì lập luận không còn áp dụng được nguyên vẹn.

Bất đẳng thức trên nói về trung bình, còn một histogram cụ thể vẫn có thể cho entropy cao hơn giá trị thật. Với số kết quả cố định, tăng mẫu có thể làm độ lệch nhỏ đi. Khó hơn là trường hợp giống bộ từ vựng: rất nhiều khả năng, đa số chưa xuất hiện lần nào. Khi ấy một công thức hiệu chỉnh đơn giản có thể không đủ.

## IT9.3 | Chưa thấy lần nào không có nghĩa là không thể xảy ra

Đem histogram đi tính KL thì còn rắc rối hơn. Một sự kiện chưa xuất hiện trong mẫu có tần suất 0, và chỉ cần $\hat q=0$ ở nơi $\hat p>0$ là $\mathrm{KL}(\hat p\,\|\,\hat q)=\infty$. Giá trị vô hạn này có thể chỉ phản ánh rằng hai tập dữ liệu nhỏ không trùng nhau, trong khi hai quần thể phía sau vẫn chồng lên nhau bình thường.

Cách chữa quen thuộc là cộng thêm một số đếm giả cho mọi kết quả, gọi là smoothing. Nó tránh được số 0, nhưng hãy hiểu đúng việc mình vừa làm: bạn đã đưa thêm một giả định ban đầu, và con số thu được là kết quả của một ước lượng khác. Nếu cộng một $\varepsilon$ tùy ý rồi báo cáo như thể đó là KL chính xác giữa hai phân phối ban đầu, người đọc sẽ hiểu sai.

Mọi chuyện trên chỉ xảy ra khi ta có số đếm từ một quần thể chưa biết. Nếu bạn có đủ logit của mô hình thì tổng trên bộ từ vựng là chính xác, không có độ lệch histogram nào. Dĩ nhiên, đo chính xác phân phối của mô hình chưa có nghĩa là nó khớp với tần suất ngoài đời.

## IT9.4 | Hai lựa chọn chắc chắn, trộn lại trông như phân vân

Lấy hai prefix, mỗi cái chiếm trọng số $1/2$. Ở prefix đầu, mô hình luôn chọn token thứ nhất: $(1,0)$. Ở prefix sau, nó luôn chọn token thứ hai: $(0,1)$. Trong từng tình huống mô hình không hề phân vân, nên entropy trung bình theo prefix bằng 0.

Bây giờ hãy gộp trước, tính sau. Phân phối trung bình là $(1/2,1/2)$ và entropy của nó bằng $\ln2$.

Hai con số ấy có tên cả. Gọi $X$ là prefix và $Y$ là token. Entropy trung bình theo prefix là $H(Y\mid X)$, độ mơ hồ về token khi đã biết mình đang ở đâu. Entropy của phân phối trung bình là $H(Y)$, độ mơ hồ khi không biết. Hiệu của chúng, theo định nghĩa ở IT2, là thông tin tương hỗ giữa "đang ở prefix nào" và "token nào được chọn", dưới cách trộn ta vừa khai báo. Ở đây nó bằng $\ln 2$. Nếu bảng theo dõi báo $\ln2$ và bạn kết luận policy vẫn đang thăm dò, bạn đã nhầm sự khác nhau giữa các prompt với sự phân vân trong mỗi prompt.

Chuyện tương tự xảy ra với một nhóm mô hình (ensemble). Hiệu giữa entropy của phân phối trung bình và trung bình các entropy đo mức các thành viên bất đồng với nhau. Muốn đọc hiệu này là độ bất định do thiếu hiểu biết thì cần thêm giả định, vì vài mô hình chỉ khác nhau ở seed chưa hẳn là các mẫu lấy từ một posterior. [RM3](lesson:rm-uncertainty) có ví dụ với reward model, còn [IT2](lesson:it-dependence) dẫn các đẳng thức về thông tin tương hỗ.

:::far Khoảng chênh ấy đã có tên
Entropy của phân phối trung bình trừ đi trung bình các entropy chính là Jensen–Shannon ở [IT5](lesson:it-divergences), nơi ta giấu tên mô hình rồi đoán xem ai viết ra token. Hai prefix $(1,0)$ và $(0,1)$ trong mục này là cặp tách hẳn nhau của bài ấy, nên JS lên tới mức cao nhất của nó, $\ln2$ nat hay $1$ bit. Vậy hỏi "entropy cao vì phân vân hay vì trộn" cũng là hỏi các phân phối bị trộn cách nhau bao xa theo JS.
:::

## IT9.5 | Tính trong không gian log để khỏi mất số

Có khi khái niệm đã đúng mà máy vẫn trả về $-\infty$: một xác suất dương nhưng quá nhỏ bị làm tròn thành 0, rồi mới lấy log. Cách tránh là đừng đi qua xác suất. Với logit hữu hạn $z$, tính thẳng

$$\log\operatorname{softmax}(z)_i=z_i-\operatorname{logsumexp}(z)$$

Trong `logsumexp`, trừ đi giá trị lớn nhất trước khi lấy mũ sẽ tránh được phần lớn trường hợp tràn số. Hai trường hợp vẫn cần bạn tự quyết định cách xử lý: một hàng bị che hết, và đầu vào vốn đã hỏng. Các hạng $p_i\log(p_i/q_i)$ có $p_i=0$ được quy ước bằng 0; hãy bỏ chúng ra trước khi nhân, kẻo phép $0\times\text{NaN}$ làm hỏng cả tổng.

Đừng nhầm những mẹo số học này với việc thay đổi đại lượng. Cắt ngưỡng xác suất, cắt ngưỡng tỉ số log, hay giữ top-k rồi chuẩn hóa lại đều cho ra một phép đo khác, và gradient cũng có thể khác. Không gian log cũng không cứu được trường hợp $q$ thật sự bằng 0 ở nơi $p$ dương.

Khi hai phân phối gần trùng nhau, máy có thể báo KL âm một chút xíu. Đó là sai số làm tròn, nên hãy ghi kiểu số và mức sai số bạn chấp nhận. Còn nếu KL âm rõ rệt, đừng nới mức sai số cho qua: nhiều khả năng bạn quên chuẩn hóa, hoặc truyền nhầm tham số vào hàm.

## IT9.6 | Gọi `KLDivLoss`: chiều nào, chia cho cái gì?

Thứ tự tham số là chỗ nhiều người vấp nhất. Trong tài liệu PyTorch 2.15, `KLDivLoss` nhận `input` là $\log q$ và `target` là $p$. Ở mỗi phần tử nó tính $p(\log p-\log q)$, nên sau khi cộng theo các lớp ta được $\mathrm{KL}(p\,\|\,q)$. Tức là thứ tự truyền vào **ngược** với thứ tự viết trên giấy. Cờ `log_target=True` chỉ báo rằng `target` đã ở dạng log, chiều KL vẫn giữ nguyên.

Chỗ vấp thứ hai là phép lấy trung bình. Giả sử dữ liệu có dạng $[B,T,V]$: $B$ câu, $T$ vị trí, $V$ từ. Chế độ mặc định `mean` chia tổng cho mọi phần tử, kể cả chiều từ vựng. Chế độ `batchmean` chia cho riêng $B$, nên các vị trí trong một câu vẫn được cộng dồn. Lab bên dưới lấy $B=2$, $T=3$, $V=4$ và tổng KL bằng 6: `batchmean` cho $3$, `mean` cho $0{,}25$, còn trung bình thật sự trên mỗi token là $1$.

Muốn có trung bình trên các token hợp lệ, bạn cộng theo chiều từ vựng trước, nhân với mặt nạ, rồi chia cho số vị trí hợp lệ. `CrossEntropyLoss` lại có quy tắc riêng cho nhãn dạng chỉ số, nhãn dạng xác suất và trọng số lớp; [IT3](lesson:it-logloss) nói kỹ về nhãn hợp lệ và cách sắp xếp chiều dữ liệu.

## IT9.7 | KL âm: kiểm tra tổng xác suất trước đã

Mục IT9.5 dặn rằng KL âm rõ rệt thường là dấu hiệu quên chuẩn hóa. Đây là một trường hợp như thế. Đưa $p=(0{,}2;\,0{,}2)$ và $q=(0{,}4;\,0{,}4)$ vào công thức $\sum_i p_i\log(p_i/q_i)$. Mỗi hạng là $0{,}2\ln\tfrac12$, cộng lại được $-0{,}4\ln2$. Ta vừa tìm ra phản ví dụ cho định lý KL không âm chăng?

Hãy cộng thử từng vector: $p$ có tổng $0{,}4$, $q$ có tổng $0{,}8$. Chúng chưa phải phân phối xác suất, nên định lý không nói gì về chúng. Chuẩn hóa lại thì cả hai thành phân phối đều và KL bằng 0, nhưng khi đó ta đang trả lời một câu hỏi khác với ban đầu. Điều không nên làm là ép kết quả âm về 0, vì như vậy lỗi vẫn còn nguyên mà dấu vết thì mất. Divergence cho vector chưa chuẩn hóa cũng có, nhưng đó là những định nghĩa riêng với tính chất riêng.

## IT9.8 | Ghi lại cách đo, và đoán trước entropy sẽ đi về đâu

Một báo cáo tốt cho phép người khác tính lại đúng con số của bạn. Hãy ghi: phiên bản mô hình, đó là mô hình gốc hay policy sinh dữ liệu, biến nào được đo và điều kiện trên gì, cơ số log, tổng chính xác hay ước lượng từ mẫu, cách xử lý xác suất 0, mặt nạ và cách lấy trung bình. Nếu bạn chỉnh temperature hay top-p, phân phối trước và sau khi chỉnh là hai thứ khác nhau, nên báo cả hai.

Còn trong RL, nhiều người chờ đợi entropy giảm dần khi reward tăng. Điều đó hay gặp nhưng không có định lý nào bắt buộc. Ta kiểm tra ở một prefix cố định, với $p=\operatorname{softmax}(z)$. Khi logit dịch một chút $\Delta z$, entropy đổi xấp xỉ

$$\Delta H\approx-\operatorname{Cov}_p(\log p,\Delta z)$$

Nói bằng lời: đẩy thêm logit của những token vốn đã có xác suất cao thì entropy giảm, đẩy những token hiếm thì entropy tăng. Với $p=(0{,}8;\,0{,}2)$, tăng logit đầu làm entropy đổi với tốc độ $-0{,}16\ln4$. Tăng logit thứ hai cho đúng con số ấy với dấu dương. Vậy cùng một policy, entropy đi lên hay xuống tùy reward thưởng cho token nào.

:::slow Con số $0{,}16\ln4$ từ đâu ra?
Hiệp phương sai là trung bình của tích, trừ đi tích hai trung bình. Tăng riêng logit đầu, tức $\Delta z=(1;\,0)$. Trung bình của $\Delta z$ theo $p$ là $0{,}8$. Trung bình của tích $\log p\cdot\Delta z$ chỉ còn hạng đầu, $0{,}8\ln0{,}8$. Trừ đi $0{,}8\times(0{,}8\ln0{,}8+0{,}2\ln0{,}2)$ rồi gom lại, ta được $0{,}8\times0{,}2\times(\ln0{,}8-\ln0{,}2)=0{,}16\ln4$. Công thức có dấu trừ đứng trước, nên tốc độ là $-0{,}16\ln4$. Làm lại với $\Delta z=(0;\,1)$, bạn sẽ gặp đúng các số ấy với dấu ngược.
:::

Nếu thay $\Delta z$ bằng $\eta A$, tức learning rate nhân advantage, công thức chỉ đúng khi bước cập nhật thật sự dịch logit đi như vậy, điều mà một bước policy gradient hay Adam bất kỳ không bảo đảm. Entropy trung bình còn đổi vì một lý do nữa: policy mới ghé qua những prefix khác với policy cũ.

Lab dưới đây gom các ví dụ của bài lại: bốn kết quả tung xu, khoảng cách của hỗn hợp, các cách lấy trung bình và hai tốc độ vừa nêu.

[[27 code]]
.title IT9 · Tính tay các phép đo entropy và KL
.prompt Trước khi mở lời giải, hãy tính: entropy plug-in trung bình khi tung xu hai lần, hai con số của hỗn hợp, và ba cách chia tổng KL bằng 6 với $B=2$, $T=3$, $V=4$. Rồi thử đổi $p=(0{,}8;\,0{,}2)$ thành phân phối đều và đoán tốc độ đổi entropy.
.explain Mọi kết quả đều đến từ liệt kê đủ trường hợp hoặc công thức, không có lấy mẫu ngẫu nhiên. Lab không gọi `KLDivLoss`, nên khi dùng thư viện bạn vẫn cần đối chiếu một ví dụ nhỏ như thế này với đầu ra của hàm.
[[/]]

[[28 summary]]
.items
- Trung bình surprisal cho đúng entropy, còn entropy của histogram thì trung bình bị thấp hơn khi các mẫu độc lập và cùng phân phối.
- `KLDivLoss` với `input` là $\log q$ và `target` là $p$ tính $\mathrm{KL}(p\,\|\,q)$. Trên dữ liệu $[B,T,V]$, `batchmean` chưa phải trung bình theo token hợp lệ.
- Entropy tăng hay giảm sau một bước cập nhật tùy logit nào được đẩy và policy ghé qua những prefix nào.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

## IT9.9 | Một batch rất yên ả có thể đang giấu điều tệ nhất

Bài tập cuối lấy từ [KL3](lesson:kl-estimation-audit). Có một token hiếm $R$ với $p(R)=0{,}001$, nhưng mô hình kia cho nó xác suất gần như không: $\log q(R)=-1000$. Bạn lấy 100 mẫu từ $p$ rồi trung bình tỉ số log. Bạn nghĩ sẽ thấy số nào?

Hơn 90% số batch không chứa $R$ lần nào. Trong những batch ấy, trung bình tỉ số log chỉ khoảng $-0{,}001$, trong khi KL thật gần $0{,}992$. Tệ hơn nữa, mọi mẫu đều giống nhau nên phương sai đo được bằng 0, trông như một phép đo hoàn hảo. Phương sai bằng 0 ở đây chỉ cho biết batch này chưa gặp sự kiện hiếm.

Nếu có logit của cả bộ từ vựng ở mỗi prefix, bạn cộng trực tiếp và loại hẳn phần nhiễu do lấy mẫu token. Phần còn lại là các prefix có đủ đại diện hay không. Vì vậy hãy báo cáo hai tầng: ở mỗi prefix con số được tính thế nào, và trung bình bên ngoài đại diện cho tập prompt nào. Nếu API chỉ trả về top-k, [KL1](lesson:kl-partitions) chỉ ra đại lượng nào còn tính được từ phần giữ lại và phần đuôi.

[[33 quiz]]
.qs
Q: Tung một đồng xu cân bằng hai lần độc lập rồi tính entropy từ histogram. Trung bình bạn nhận được bao nhiêu bit?
A) $1$
B) $0$
C) $2$
*D) $0{,}5$
E: AA và BB cho 0 bit, AB và BA cho 1 bit, mỗi kết quả có xác suất $0{,}25$. Entropy thật là 1 bit, nên ước lượng này thấp một nửa.

Q: Hai prefix có trọng số bằng nhau, token tiếp theo chắc chắn là $(1,0)$ ở prefix đầu và $(0,1)$ ở prefix sau. Trung bình entropy và entropy của phân phối trung bình lần lượt là gì?
*A) $0$ và $\ln2$
B) $\ln2$ và $0$
C) $\ln2$ và $\ln2$
D) $0$ và $0$
E: Trong mỗi prefix không có gì ngẫu nhiên. Phần $\ln2$ chỉ xuất hiện khi ta quên mất mình đang ở prefix nào.

Q: Trong PyTorch 2.15 bạn gọi `KLDivLoss` với `input` là $\log q$, `target` là $p$, rồi cộng theo các lớp. Bạn được KL chiều nào?
A) $\mathrm{KL}(q\,\|\,p)$
*B) $\mathrm{KL}(p\,\|\,q)$
C) $\mathrm{JS}(p,q)$
D) $\mathrm{CE}(q,p)$
E: Hàm tính $p(\log p-\log q)$ ở từng phần tử, nên kỳ vọng lấy theo $p$, tức theo `target`. Thứ tự truyền tham số không quyết định chiều.

Q: Ở một prefix cố định, logit của softmax dịch đi một chút $\Delta z$. Entropy đổi xấp xỉ bao nhiêu?
A) Luôn âm, vì mô hình học thêm thì chắc chắn hơn
B) $-\eta\operatorname{Cov}(\log p,A)$ với mọi optimizer
*C) $-\operatorname{Cov}_p(\log p,\Delta z)$
D) Luôn bằng $0$ ở bậc nhất
E: Dấu tùy việc ta đẩy token đang phổ biến hay token đang hiếm. Lựa chọn ‹B› chỉ đúng khi bước cập nhật thật sự dịch logit đi $\eta A$.
[[/]]
