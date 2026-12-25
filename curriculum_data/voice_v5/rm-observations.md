@lesson rm-observations | RM2 | Likelihood cho Reward Modeling: Pair, Plackett–Luce Ranking, Tie & Ratings
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.p.p.h3.p.p.formula.p.h3.p.p.h3.p.p.code.h3.p.p.p.summary.reflist.quiz
@title
Chọn likelihood theo đúng thứ người chấm đã nói
@short
Xếp hạng, hòa và điểm số
@lede
Người thì chọn câu hay hơn, người thì xếp hạng cả ba câu, người thì bảo "hòa", người thì cho 4 trên 5. Bốn kiểu trả lời ấy có dạy cho reward model cùng một điều không?
@studio
- Ba người đều ghi "không chọn": một người lưỡng lự giữa hai câu, một người thấy hai câu ngang nhau, một người không đủ thông tin để chấm. Giải thích vì sao nên lưu ba trường hợp này khác nhau.
- Với độ mạnh $[3;2;1]$, tự tính xác suất Plackett–Luce của thứ hạng $A\succ B\succ C$ và tích của ba cặp. Rồi suy xác suất $A$ thắng trong mô hình Davidson khi biết chắc trận đấu không hòa.
- Bạn sắp thuê người xếp hạng 4 câu trả lời cho mỗi prompt và cho phép hòa. Hãy thiết kế bảng dữ liệu: lưu những cột nào, dùng likelihood nào, đặt trọng số ra sao, chia train/test theo nhóm gì?
@body

[[0 meaning]]
.why Loss nào cũng ngầm giả định người chấm được phép trả lời những gì. Chọn loss trước rồi ép dữ liệu vào sau, ta có thể mất thông tin hoặc bịa thêm thông tin. Bài này đi theo chiều ngược lại: xem người chấm nói gì, rồi viết likelihood cho đúng điều đó.
.learn
- Suy xác suất của một thứ hạng theo Plackett–Luce và thấy nó trở về Bradley–Terry khi chỉ có hai câu.
- Tính ra bằng số rằng xác suất cả thứ hạng khác tích xác suất các cặp.
- Phân biệt nhãn mềm $0{,}5$ với một kết quả "hòa" thật sự.
- Ghi rõ trọng số theo prompt và theo cặp, giả định khi dùng điểm 1–5, và cách chia nhóm dữ liệu.
.pre HF1 về các kiểu nhãn và cặp tách từ thứ hạng; HF2 về Bradley–Terry. DP5 sẽ gặp lại nhãn mềm, nhiễu và sở thích vòng tròn.
.next RM3 về đánh giá dự đoán xác suất; RM5 về nhiều tiêu chí và nhiều nhóm người dùng.
[[/]]

## RM2.1 | Người chấm đã thật sự nói điều gì?

Một người nói "$A$ hay hơn $B$". Người khác xếp $A\succ B\succ C$. Người thứ ba nói "hai câu ngang nhau". Người thứ tư cho $A$ 4 điểm. Cả bốn đều có thể nằm chung một bảng tên là "dữ liệu sở thích", nhưng họ trả lời bốn câu hỏi khác nhau. [HF1](lesson:hf-data) đã cảnh báo rằng các cặp tách ra từ một thứ hạng thì phụ thuộc nhau, còn [HF2](lesson:hf-reward) mới chỉ xử lý loại dữ liệu đơn giản nhất là thắng hoặc thua.

Muốn dùng cả bốn loại, với mỗi loại ta cần một *likelihood*: công thức cho biết, nếu điểm của các câu là thế này, người chấm sẽ trả lời như vậy với xác suất bao nhiêu. Có likelihood rồi thì loss chỉ là âm log của nó.

Bắt đầu từ chỗ đã biết. Gọi $r_A,r_B,\ldots$ là điểm của các câu trả lời cho cùng một prompt. Bradley–Terry ở HF2 là $\sigma(r_A-r_B)=1/(1+e^{r_B-r_A})$. Nhân cả tử lẫn mẫu với $e^{r_A}$, ta được $P(A\succ B)=e^{r_A}/(e^{r_A}+e^{r_B})$. Đọc theo cách này, mỗi câu có một độ mạnh $e^r$ và thắng với xác suất bằng phần của nó trong tổng. Mô hình chỉ có hai kết cục.

Khi có thứ hạng của $K$ câu, ta có thể hình dung người chấm chọn lần lượt: nhìn cả nhóm, nhặt câu hay nhất, bỏ nó ra, rồi nhặt câu hay nhất trong số còn lại. Nếu mỗi lần nhặt đều theo softmax của điểm, ta có mô hình **Plackett–Luce**. Đây là một giả định về cách người ta chọn. Không phải ai cũng xếp hạng như vậy, chẳng hạn có người tìm câu dở nhất trước.

[[4 anim]]
% scene=btpair id=anim-rm-observations-1
.lens Dữ liệu so sánh cặp chỉ cho biết ai thắng. Nó không kể là thắng sát nút hay thắng đậm.
[[/]]

[[5 conceptlab]]
% model=bradley id=rm-observations-lab-1
.lens Cộng cùng một lượng vào cả hai điểm rồi nhìn xác suất. Thử nói trước: vì sao từ các phép so sánh ta không bao giờ biết được điểm "tuyệt đối"?
[[/]]

## RM2.2 | Xác suất của cả một thứ hạng

Chuyển câu chuyện "nhặt lần lượt" thành công thức. Ở lượt $t$, tử số là câu được nhặt, mẫu số là tổng trên những câu **còn lại**. Nhân các lượt với nhau ta được xác suất cả thứ hạng $i_1\succ i_2\succ\cdots\succ i_K$.

[[8 formula]]
% công thức (giữ nguyên): P_{\rm PL}(i_1\succ\cdots\succ i_K)=\prod_{t=1}^{K-1}\frac{\exp(r_{i_t})}{\sum_{j=t}^{K}\exp(r_{i_j})}
.cap Mỗi thừa số là một lần nhặt. Tích dừng ở $K-1$ vì khi chỉ còn một câu thì không còn gì để chọn. Với $K=2$, công thức trở về đúng Bradley–Terry.
[[/]]

Lấy ba câu có độ mạnh $e^r$ là $[3;2;1]$ và thứ hạng $A\succ B\succ C$. Lượt đầu, $A$ được nhặt với xác suất $3/6$. Lượt sau chỉ còn $B$ và $C$, nên $B$ được nhặt với xác suất $2/3$. Nhân lại: $(3/6)(2/3)=1/3$, và loss (âm log-xác suất) bằng $\ln3$.

Nhiều người làm nhanh hơn: tách thứ hạng thành ba cặp rồi nhân ba xác suất Bradley–Terry. Ta được $(3/5)(3/4)(2/3)=3/10$. Hai con số lệch nhau dù dùng chung một bộ điểm. Từng xác suất cặp vẫn hợp với Plackett–Luce, cái sai là coi ba cặp như ba sự kiện độc lập rồi nhân chúng. Biết $A$ hơn $B$ và $B$ hơn $C$ thì chuyện $A$ hơn $C$ đâu còn là tin mới. Bạn vẫn có thể dùng tổng loss của các cặp làm mục tiêu huấn luyện, chỉ cần gọi đúng tên nó là loss ghép từ cặp.

:::slow Phần xác suất bị thiếu đi đâu?
Nếu ba cặp là ba trận đấu độc lập, sẽ có cả những kết quả chạy vòng: $A$ hơn $B$, $B$ hơn $C$, rồi $C$ hơn $A$. Với độ mạnh $[3;2;1]$, vòng này có xác suất $(3/5)(2/3)(1/4)=1/10$, vòng ngược lại cũng $(2/5)(1/3)(3/4)=1/10$. Vậy phép nhân đã dành $1/5$ xác suất cho những kết quả mà một người xếp hạng không bao giờ viết ra được. Sáu thứ hạng thật chỉ còn chia nhau $4/5$.
:::

Gradient cho thấy mỗi lượt nhặt dạy điều gì. Mỗi lượt là một softmax trên những câu còn lại, nên đạo hàm của loss theo điểm vẫn là "xác suất trừ nhãn" như ở [IT3](lesson:it-logloss), với nhãn bằng 1 ở câu được nhặt. Lượt đầu, đạo hàm theo $[r_A;r_B;r_C]$ là $[3/6-1;\,2/6;\,1/6]=[-1/2;\,1/3;\,1/6]$: đẩy $A$ lên, kéo $B$ và $C$ xuống. Lượt hai thêm $[0;\,2/3-1;\,1/3]=[0;\,-1/3;\,1/3]$. Cộng lại được $[-1/2;\,0;\,1/2]$. Câu $B$ bị kéo xuống một lần, đẩy lên một lần, và ở đúng bộ số này hai lực vừa khít triệt tiêu. Đổi độ mạnh đi thì $B$ sẽ nhận lực khác 0. Ba số luôn cộng lại bằng 0, vì cộng một hằng số vào mọi điểm không làm xác suất đổi.

Còn một quyết định nữa mà mã nguồn thường làm thay bạn. Prompt có nhiều câu trả lời sẽ sinh ra rất nhiều cặp. Lấy trung bình trên mọi cặp thì những prompt ấy chiếm phần lớn loss, như prompt chiếm $6/7$ trong ví dụ bảy cặp ở HF1. Lấy trung bình trong từng prompt trước, rồi trung bình qua các prompt, là một mục tiêu khác.

Dù chọn cách nào, hãy lưu lại cặp nào đến từ prompt nào, người chấm nào. Bạn cần chúng để chia dữ liệu và ước lượng sai số, vì ba cặp tách từ một thứ hạng vẫn chỉ là ý kiến của **một** người. Chấm mỗi câu một lần rồi dùng điểm ấy cho mọi cặp là cách tiết kiệm hợp lệ. Rải các cặp qua nhiều bước optimizer thì đã đổi lịch huấn luyện, cần ghi lại.

:::far Viết một thứ hạng cũng như viết một câu
Đổi chữ "câu trả lời" thành "token", Plackett–Luce trở thành thứ rất quen: mỗi lượt một softmax, xác suất cả chuỗi là tích các lượt, loss là tổng cross-entropy của từng lượt. Đó là cách [SD1](lesson:sd-sequences) tính xác suất một câu do mô hình ngôn ngữ viết. Chỗ khác là ở đây câu nào đã nhặt thì bị che khỏi các lượt sau, và điểm của mỗi câu giữ nguyên qua mọi lượt.
:::

## RM2.3 | "Hòa" khác với "năm mươi năm mươi"

Plackett–Luce lo được thứ hạng, nhưng ở lượt nào nó cũng bắt phải nhặt ra một câu hơn. Người chấm bảo hai câu ngang nhau thì sao? Cách tiện tay là gán nhãn mềm $z=0{,}5$ và dùng loss $-0{,}5\log p-0{,}5\log(1-p)$. Loss này kéo $p$ về $0{,}5$, nghe rất hợp lý. Nhưng mô hình vẫn chỉ biết hai kết cục, $A$ thắng hoặc $B$ thắng, và không có chỗ nào để nói "hòa". Một nhóm người đều chọn hòa và một nhóm chia đôi, nửa mê $A$ nửa mê $B$, cho ra cùng một nhãn $0{,}5$, dù hai nhóm ấy hoàn toàn khác nhau. Còn người bỏ trống vì không đủ thông tin lại là chuyện khác nữa, đừng ghi thành hòa.

Nếu muốn dự đoán được cả kết quả hòa, ta cần một mô hình có ba kết cục. Davidson làm việc đó: đặt $u=e^{r_A}$, $v=e^{r_B}$ là độ mạnh của hai câu, rồi thêm một phần dành cho hòa là $2\nu\sqrt{uv}$ với $\nu\ge0$. Căn của tích $uv$ là độ mạnh của một câu tưởng tượng có điểm nằm chính giữa $r_A$ và $r_B$. Nhờ dạng này, cộng cùng một số vào hai điểm thì cả ba phần cùng phóng to một tỉ lệ và xác suất đứng yên. Hai câu càng ngang sức, phần hòa càng chiếm tỉ lệ lớn.

[[15 formula]]
% công thức (giữ nguyên): P_A=\frac{u}{Z},\quad P_B=\frac{v}{Z},\quad P_T=\frac{2\nu\sqrt{uv}}{Z},\qquad Z=u+v+2\nu\sqrt{uv}
.cap Ba kết cục chia nhau tổng $Z$: $A$ thắng, $B$ thắng, và hòa. Tham số $\nu$ cho biết người chấm hay chọn hòa tới mức nào.
[[/]]

Cho hai câu ngang sức, $u=v$, và $\nu=1$. Khi đó $Z=4u$, nên ba xác suất là $[1/4;\,1/4;\,1/2]$. Cùng hai điểm bằng nhau ấy, mô hình hai kết cục nói $[1/2;\,1/2]$. Không bên nào sai, chúng trả lời hai câu hỏi khác nhau. Muốn đối chiếu thì hỏi: *nếu biết chắc không hòa*, $A$ thắng với xác suất bao nhiêu? Ta bỏ phần hòa ra rồi chia lại: $P_A/(P_A+P_B)$. Tổng $Z$ có ở cả tử lẫn mẫu nên triệt tiêu, còn $u/(u+v)$, đúng bằng Bradley–Terry. Đừng nhầm con số này với $P_A$, vốn còn tính cả khả năng hòa.

Hai điều cần nhớ khi dùng thật. Muốn học được $\nu$, dữ liệu phải ghi lại những lần hòa. Và bài này theo cách viết $2\nu$ của Newman (§6); nguồn khác có thể gộp số 2 vào tham số, nên đừng chép giá trị $\nu$ từ bài này sang bài kia khi chưa so công thức. Mô hình cũng không cho biết vì sao người ta chọn hòa.

## RM2.4 | Điểm 5 hơn điểm 4 bao nhiêu?

Còn người thứ tư, người cho $A$ 4 điểm. Với nhãn 1–5, phản xạ đầu tiên thường là dùng loss bình phương. Khi làm vậy bạn đã ngầm nói rằng đi từ 4 lên 5 cũng quý bằng đi từ 1 lên 2. Bảng tiêu chí chấm có nói thế không? Nếu mỗi mức được mô tả đủ kỹ để khoảng cách có nghĩa thì hồi quy, tức đoán thẳng con số, là lựa chọn chấp nhận được. Nếu các mức chỉ cho biết thứ tự, có loại mô hình thứ bậc: nó đặt vài ngưỡng tăng dần trên trục điểm, và điểm rơi vào giữa hai ngưỡng nào thì ứng với mức ấy. Chọn bên nào thì bạn cũng đang đặt giả định về đơn vị và về nhiễu.

Lời nhận xét "$A$ tốt hơn **nhiều**" cũng vậy. Nó không cho biết biên trong loss nên là $\gamma=1$ hay $2$. Một số trainer nhận biên làm đầu vào, và biên ấy chỉ dời đường cong logistic đi: nó chưa phải xác suất, cũng không phải mức đích để dừng như loss bình phương của IPO. Bạn có thể so hai cơ chế này ở [SP1](lesson:simpo-objective) và [IP2](lesson:ipo-estimation).

## RM2.5 | Khi một điểm số không kể hết câu chuyện

Bradley–Terry và Plackett–Luce đều gán cho mỗi câu một điểm chung cho mọi người. Có những sở thích không chịu nằm gọn trong đó: thích vòng tròn ($A$ hơn $B$, $B$ hơn $C$, mà $C$ lại hơn $A$), đổi ý khi thấy thêm một lựa chọn, hay hai nhóm người có gu trái ngược. Những chuyện này không làm loss theo cặp trở nên vô dụng, nhưng chúng là lý do để bạn hỏi lại cùng một cặp nhiều lần, xem phần mô hình giải thích sai, và kiểm tra riêng từng nhóm dữ liệu. [RM5](lesson:rm-multiobjective) sẽ bàn cách xử lý khi nhiều nhóm bất đồng, thay vì gọi tất cả là nhiễu nhãn.

Trước khi huấn luyện, hãy ghi lại: người chấm trả lời theo đơn vị nào, được phép chọn những kết cục nào, hòa và bỏ trống lưu ra sao, likelihood, trọng số theo cặp hay theo prompt, và nhóm dùng để chia dữ liệu. Danh sách ấy cũng giúp bạn khi so hai mô hình. Một bên báo độ chính xác chỉ trên các cặp có thắng thua, bên kia báo độ chính xác trên cả ba kết cục, thì hai con số ấy không so được với nhau. Lab dưới đây cho bạn tự liệt kê cả sáu thứ hạng của ba câu.

[[23 code]]
.title RM2 · Sáu thứ hạng, ba cặp và một trận hòa
.prompt Viết ra sáu thứ hạng có thể có của ba câu với độ mạnh $[3;2;1]$, tính xác suất Plackett–Luce của từng thứ hạng và kiểm tra tổng bằng 1. Rồi tính tích ba cặp cho $A\succ B\succ C$. Sau khi chạy, đổi độ mạnh và xem gradient của câu ở giữa còn bằng 0 không.
.explain Bạn sẽ thấy $1/3$ đối lại $0{,}3$, tổng sáu thứ hạng bằng $1$, gradient $[-0{,}5;\,0;\,0{,}5]$ và ba xác suất Davidson $0{,}25$; $0{,}25$; $0{,}5$. Lab tính từ điểm cho sẵn, chưa ước lượng điểm từ dữ liệu.
[[/]]

## RM2.6 | Người chấm khó, người chấm dễ và một thứ tự bị đảo

Tới giờ ta vẫn coi người chấm nào cũng như nhau. Thử bỏ giả định ấy. Có một câu trả lời tốt và một câu kém. Người chấm khó tính cho câu tốt 3 điểm, câu kém 1 điểm. Người chấm dễ tính cho câu tốt 5, câu kém 4. Hai người đồng ý hoàn toàn: câu tốt hơn câu kém.

Bây giờ giả sử do cách phân công, câu tốt chỉ được người khó tính chấm, còn câu kém chỉ được người dễ tính chấm. Dữ liệu ghi: câu tốt 3, câu kém 4. Thứ tự bị đảo mà không ai chấm sai. Nghịch lý Simpson ở [PB1](lesson:pb-events) cũng sinh ra từ chỗ này: ở đó mô hình yếu hơn thắng vì gặp nhiều bài dễ, ở đây câu kém thắng vì gặp người chấm dễ. Reward model học từ bảng này sẽ học một phần **ai chấm**, thay vì câu nào tốt. Thu thập thêm dữ liệu theo cùng cách phân công cũng chỉ lặp lại cái sai ấy.

Có ba cách giảm bớt. Cho mỗi người chấm nhiều câu rồi trừ đi điểm trung bình của chính họ. Để một nhóm câu chung cho nhiều người cùng chấm, nhờ đó ước lượng được ai khó ai dễ. Hoặc đưa hai câu cho cùng một người so sánh, khi đó mức khó tính của họ tự triệt tiêu. Cách cuối vẫn có một điểm yếu: hai câu gần ngang nhau mà bắt buộc phải chọn thì câu trả lời gần như tung đồng xu, nên hãy cho phép họ nói "không phân biệt được".

[[28 summary]]
.items
- Xác suất của cả một thứ hạng khác tích xác suất các cặp tách ra từ nó, vì các cặp ấy không độc lập.
- Nhãn mềm $0{,}5$ chỉ nói "cân bằng giữa $A$ và $B$". Muốn dự đoán khả năng hòa phải có mô hình ba kết cục.
- Điểm 1–5 và biên thắng cần đơn vị rõ ràng. Số cặp cũng không phải là số người đã chấm độc lập.
[[/]]

[[29 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[30 quiz]]
.qs
Q: Ba câu có độ mạnh $[3;2;1]$ và thứ hạng $A\succ B\succ C$. Xác suất Plackett–Luce và tích xác suất của ba cặp lần lượt là bao nhiêu?
A) Cả hai bằng $1/3$
B) Cả hai bằng $3/10$
*C) $1/3$ và $3/10$
D) $1/6$ và $1/3$
E: Plackett–Luce nhặt lần lượt: $(3/6)(2/3)=1/3$. Tích ba cặp là $(3/5)(3/4)(2/3)=3/10$. Hai số khác nhau vì ba cặp không độc lập.

Q: Hai câu ngang sức, phần hòa trong mô hình Davidson là $2\nu\sqrt{uv}$ với $\nu=1$. Xác suất $A$ thắng, $B$ thắng và hòa là:
A) $1/2$, $1/2$, $0$
B) $1/3$, $1/3$, $1/3$
C) $0$, $0$, $1$
*D) $1/4$, $1/4$, $1/2$
E: Mẫu số là $u+u+2u=4u$. Nguồn nào viết phần hòa không có số 2 thì cùng $\nu=1$ sẽ cho kết quả khác.

Q: Gán nhãn mềm $0{,}5$ cho các cặp hòa rồi dùng loss thắng/thua thông thường. Mô hình có học được xác suất hòa không?
*A) Không, vì nó vẫn chỉ có hai kết cục là $A$ hoặc $B$
B) Có, xác suất hòa luôn bằng $0{,}5$
C) Có, nếu bật dropout
D) Có, miễn là coi cả người bỏ trống là hòa
E: Muốn dự đoán hòa phải có một kết cục riêng cho nó. Người bỏ trống vì thiếu thông tin cũng khác người thấy hai câu ngang nhau.

Q: Bạn dùng loss bình phương cho nhãn 1–5. Bạn đang ngầm giả định điều gì?
A) Không giả định gì, vì điểm luôn là thang đo đều
*B) Khoảng cách giữa các mức điểm có nghĩa và so được với nhau
C) Mọi bản ghi đều có đủ nhãn
D) Các cặp tách từ điểm đều độc lập
E: Thứ tự $1<2<\cdots<5$ chưa cho biết các bước có bằng nhau không. Dùng hồi quy là một lựa chọn mô hình, cần dựa vào bảng tiêu chí chấm.

Q: Câu tốt chỉ do người khó tính chấm, câu kém chỉ do người dễ tính chấm. Rủi ro lớn nhất là gì?
A) Nhiễu ngẫu nhiên, sẽ hết khi có thêm dữ liệu cùng kiểu
B) Không có rủi ro vì ai cũng chấm đúng
C) Huấn luyện chậm hơn
*D) Mô hình học ai chấm thay vì câu nào tốt
E: Đây là lệch có hệ thống do cách phân công. Thêm dữ liệu cùng cách phân công chỉ củng cố chỗ lệch đó.
[[/]]
