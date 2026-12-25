@lesson gr-update-audit | GR3 | Kiểm tra Một Update GRPO: Policy Versions, Clip Fraction, ESS & Giảm Loss
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.p.h3.p.p.quiz
@title
Khám bệnh cho một lần cập nhật GRPO
@short
Truy vết một lần cập nhật
@lede
Phần thưởng lúc huấn luyện tăng đều, còn điểm trên bài mới lại giảm. Lỗi ở bộ chấm, ở dữ liệu cũ, hay ở một mẫu số tính sai? Ta sẽ lấy một batch nhỏ, đông cứng nó lại và lần từng khâu.
@studio
- Chưa cập nhật gì mà tỉ số xác suất đã khác 1. Giải thích cho một bạn vì sao chuyện này xảy ra khi engine sinh mẫu dùng luật lấy mẫu khác với lúc chấm lại.
- Tính tay: bốn trường hợp tỉ số $1{,}4$ và $0{,}7$ với advantage $\pm1$, trường hợp nào rơi vào phần phẳng? ESS của $[1,1,1,1]$ và $[1,1,1,9]$ là bao nhiêu?
- Thiết kế bản ghi gọn nhất cho một batch, sao cho nhìn vào đó bạn phân biệt được ba lỗi: bộ chấm đổi phiên bản, engine lệch nhau, và policy đã trôi đi.
@body

[[0 meaning]]
.why Khi một lần chạy GRPO hỏng, chỉnh thử siêu tham số vừa tốn tiền vừa dễ che mất nguyên nhân. Bài này cho bạn một quy trình: ghi lại bốn bảng số liệu của cùng một batch, rồi loại trừ từng khâu một.
.learn
- Phân biệt bốn policy trong một lần cập nhật: bản sinh mẫu, bản cũ, bản hiện tại và bản tham chiếu.
- Tính tỉ lệ ra ngoài khoảng cắt, tỉ lệ rơi vào phần phẳng và ESS, đúng theo đơn vị cần đo.
- Khoanh lỗi vào từng khâu: phần thưởng, mặt nạ, cách lấy trung bình, hay dữ liệu đã cũ.
.pre Bài 2 về loss của GRPO; PG2 về vùng phẳng, PG4 về KL, PG5 về mẫu số; R14 về đánh giá policy và SD8 về ghi chép lúc sinh mẫu.
.next U3 và IcePop (bài 5) sửa lệch giữa hai engine; VR6 bàn chi phí và cách đánh giá.
[[/]]

## GR3.1 | Từ một triệu chứng tới bốn tấm bảng

Phần thưởng khi huấn luyện tăng, độ chính xác trên tập giữ riêng giảm. Danh sách nghi phạm khá dài: bộ chấm sai, mẫu đã cũ, mặt nạ lệch, nhóm bị xé trước khi tính độ lệch chuẩn, cách chia độ dài đã đổi, hoặc policy thật sự học một thói quen xấu. Từ một đường biểu diễn, bạn không thể biết là ai. [GRPO](lesson:grpo) cho bạn khái niệm, [PG5](lesson:pg-weighting) cho cách lấy trung bình, [U3](lesson:u-mismatch) nói về lệch giữa lúc huấn luyện và lúc sinh mẫu. Giờ ta ghép chúng thành một cuộc điều tra trên một batch nhỏ.

Bạn cần bốn bảng, nối được với nhau theo prompt, nhóm, câu trả lời và vị trí token:

- **Bảng sinh mẫu:** checkpoint đã thật sự sinh ra câu, các tùy chọn lấy mẫu, mã token, lý do dừng, log-xác suất ghi ngay lúc sinh.
- **Bảng phần thưởng:** bộ tách đáp án, phiên bản bộ chấm, các thành phần điểm, và trạng thái ERROR, INVALID hay đã chấm hợp lệ.
- **Bảng nhóm:** những câu nào được tính vào trung bình và độ lệch chuẩn, quy ước tính, luật lọc và số chỗ mỗi prompt.
- **Bảng học:** log-xác suất của bản cũ, bản hiện tại và bản tham chiếu, mặt nạ, advantage, phần loss, mẫu số và số bước optimizer đã chạy.

Nếu nhiều câu được ghép chung một hàng, hãy kiểm tra mỗi token chỉ nhìn thấy đúng phần trước của câu mình. Cùng mã token mà khác phần trước thì là hai sự kiện khác nhau.

[[4 anim]]
% scene=ratioband id=anim-gr-update-audit-1
.lens Thu hẹp rồi nới rộng dải lọc. Bao nhiêu token bị bỏ, và chúng có phải là những token bất kỳ không?
[[/]]

[[5 conceptlab]]
% model=reduction id=gr-update-audit-lab-1
.lens Chỉ đổi số token của mỗi câu, giữ loss trung bình từng câu. Nếu trong log bạn chỉ thấy một con số loss, bạn có biết nó đổi vì mô hình hay vì độ dài không?
[[/]]

## GR3.2 | Một token, ba tỉ số

Người ta hay nói "tỉ số" như thể chỉ có một. Lấy một token cụ thể, cùng phần viết trước. Bản sinh mẫu cho nó xác suất $0{,}20$, bản cũ dùng khi tính loss cho $0{,}25$, bản hiện tại cho $0{,}30$. Hiện tại chia cũ là $1{,}20$. Cũ chia bản sinh mẫu là $1{,}25$. Hiện tại chia bản sinh mẫu là $1{,}50$, đúng bằng tích hai số trước.

[[8 formula]]
% công thức (giữ nguyên): \frac{p_{\rm current}(a|s)}{\mu_{\rm behavior}(a|s)}=\frac{p_{\rm current}(a|s)}{p_{\rm old}(a|s)}\frac{p_{\rm old}(a|s)}{\mu_{\rm behavior}(a|s)}.
.cap Độ lệch tổng cộng tách thành hai phần: mô hình đã học được bao nhiêu, và engine sinh mẫu lệch với engine huấn luyện bao nhiêu.
[[/]]

Cả hai thừa số ở vế phải đều là trọng số importance sampling của F1.6: mẫu do người này sinh, còn ta muốn nói về người kia. Thường thì phép cắt đặt lên thừa số thứ nhất, còn phần lệch engine được hiệu chỉnh riêng. [TM1](lesson:tm-policy-laws) sẽ gọi chúng là $r$ và $k$.

Có đẳng thức trên trong tay, bạn dễ nghĩ cắt ở đâu cũng được. Thử xem, lần này với ngưỡng hẹp $\varepsilon=0{,}1$, tức là cắt vào $[0{,}9;\,1{,}1]$: cắt $1{,}25$ về $1{,}10$ rồi nhân với $1{,}20$ được $1{,}32$. Còn nhân trước thành $1{,}50$ rồi mới cắt thì được $1{,}10$. Hai kết quả khác nhau, vậy thứ tự cắt và nhân, cũng như chỗ nào chặn gradient, đều phải ghi rõ. Bản tham chiếu dùng cho KL là policy thứ tư, cũng cần cột riêng.

Các tỉ số này chỉ sửa được cho hành động tại một chỗ, chưa sửa việc hai policy ghé những chỗ khác nhau. Chúng cũng không cứu được những token đã bị loại từ đầu. Khi lấy mẫu với top-k hay top-p, có token mô hình gốc vẫn cho xác suất mà bộ lấy mẫu không bao giờ chọn. Mọi token trong log đều có log-xác suất đầy đủ, nhưng những token vắng mặt thì log không hề báo cho bạn biết.

## GR3.3 | Hai chỉ số hay bị đọc nhầm

Chỉ số đầu tiên là "clip fraction". Cho $\varepsilon=0{,}2$ và tỉ số $1{,}4$. Với advantage $+1$, token này đã vào phần phẳng, gradient bằng 0. Với advantage $-1$, phép lấy nhỏ hơn giữ lại $-1{,}4$, và gradient vẫn đang kéo xác suất xuống. Cùng một tỉ số nằm ngoài khoảng, một trường hợp hết lực, một trường hợp còn nguyên. Vì vậy hãy ghi ba cột riêng: tỉ lệ ra ngoài khoảng, tỉ lệ rơi vào phần phẳng có xét dấu, và tỉ lệ bị che hoặc bỏ. Nếu công cụ chỉ cho một con số, hãy tra xem nó đếm cái nào và lấy trung bình theo token hay theo câu. [PG2](lesson:pg-clipping) suy đạo hàm cho từng vùng.

Chỉ số thứ hai là ESS, cỡ mẫu hiệu dụng bạn đã gặp ở PB2 và MC2. Nó đo xem trọng số có dồn vào vài mẫu không: $\mathrm{ESS}=\left(\sum w\right)^2/\sum w^2$ với các trọng số không âm. Bốn trọng số $[1,1,1,1]$ cho ESS bằng 4. Đổi thành $[1,1,1,9]$, ta được $144/84=12/7\approx1{,}71$: bốn mẫu mà sức nặng chỉ như chưa tới hai. Nhân tất cả trọng số với cùng một số dương thì ESS không đổi, dù độ lớn của loss có thể đổi.

:::slow Vì sao công thức ấy đếm được số mẫu?
Thử những trường hợp bạn đã biết đáp án. Trọng số $[1,1,0,0]$: chỉ hai mẫu còn tiếng nói, và công thức cho $2^2/2=2$. Trọng số $[0,0,0,9]$: một mẫu ôm hết, và ta được $9^2/81=1$. Với $[1,1,1,9]$, mẫu cuối giữ $9/12$ tổng trọng số, ba mẫu kia chỉ góp thêm chút ít, nên con số $1{,}71$ nằm giữa 1 và 2 là hợp lý.
:::

ESS dễ bị hiểu thành "số mẫu độc lập thật", và nó không đo điều đó. Hai trăm token trong một câu có ESS rất cao vẫn chỉ là một câu trả lời cho một đề. Hãy tính theo câu nếu bạn lo về trọng số giữa các câu, và ghi cả trước lẫn sau khi cắt hay che, vì hai thao tác ấy có thể làm trọng số trông đều đẹp hơn thực tế.

[[13 anim]]
% scene=ppoclip id=anim-gr-update-audit-2
.lens Đổi dấu advantage rồi nhìn đường cong. Phần phẳng đang ở bên phải sẽ chuyển đi đâu?
[[/]]

## GR3.4 | Hai căn bệnh có cùng triệu chứng

Bệnh thứ nhất nằm ở mẫu số. Bạn bật một mặt nạ mới, số token hợp lệ giảm từ 100 còn 20, tổng gradient ở tử số giảm từ 10 còn 4. Nếu loss chia cho số token hợp lệ, gradient đi từ $0{,}1$ lên $0{,}2$. Nếu chia cho hằng số 100, nó đi từ $0{,}1$ xuống $0{,}04$. Cùng một mặt nạ, một hệ thống báo gradient tăng gấp đôi, hệ thống kia báo giảm hơn nửa. Đó là câu hỏi "chia cho cái gì" ở PG5.10, lần này hiện ra dưới dạng một triệu chứng. Khi chạy nhiều máy, một máy bị che sạch vẫn không sao nếu mẫu số đếm trên toàn bộ. Còn nếu cả batch không còn token nào, cần một nhánh bỏ qua lần cập nhật và ghi lại rõ ràng.

Bệnh thứ hai nằm ở phần thưởng. Điểm trung bình tăng đẹp, nhưng thật ra bộ chấm vừa đổi, những câu từng báo ERROR nay thành PASS, và số nhóm được nhận tăng theo. Để thấy điều đó, hãy đặt cạnh nhau trên cùng trục thời gian: phiên bản bộ chấm, tỉ lệ câu không hợp lệ, số hệ số khác 0, và độ chính xác do một bộ chấm độc lập đáng tin tính. Phép thử quyết định rất đơn giản: chấm lại *cùng một batch* bằng bộ chấm cũ và mới. Nếu điểm tăng dù câu trả lời y nguyên, hãy sửa dữ liệu phần thưởng trước. Nếu phần thưởng và nhóm giống hệt mà đóng góp vào loss vẫn khác, hãy nhìn sang log-xác suất, phép cắt và cách lấy trung bình.

## GR3.5 | Thứ tự khám trên một batch đông cứng

Ở GR2, ta khôi phục một chỗ rẽ, đổi đúng một bước và giữ yên phần còn lại. Ở đây ta làm vậy với cả batch: đông cứng nó, rồi mỗi lần chỉ thử một khâu, từ rẻ tới đắt.

1. So hai engine. Nạp cùng một checkpoint vào engine sinh và engine huấn luyện, chưa cập nhật gì, rồi so log-xác suất của các token đã sinh trên cùng phần viết trước, cả trước và sau khi áp dụng luật lấy mẫu. Nếu đã lệch ở đây, hãy kiểm tra vị trí token, độ chính xác số học, mặt nạ, cache, định tuyến MoE và mẫu số của policy.
2. Chấm lại các câu ấy. Dùng bộ chấm đã khóa phiên bản, và tách lỗi của bộ tách đáp án khỏi những câu sai thật.
3. Gộp lại từ đầu. Tính thống kê trên đủ nhóm, tự chia thành microbatch rồi gộp lại đúng mẫu số, và so gradient trước khi bước optimizer.

Ở lần backward đầu, mọi tỉ số bằng 1 như bài 2 đã tính, nên tỉ lệ cắt gần 0 là bình thường. Bước thêm một lần trên cùng batch rồi đo xem policy đã trôi bao xa trước khi lấy mẫu mới. Khi nói dữ liệu "đã cũ", hãy đếm số bước optimizer đã chạy; số epoch hay số phút không cho biết điều đó.

Báo cáo nên đặt cạnh nhau phần thưởng lúc huấn luyện, chất lượng đo độc lập, số token có tác dụng, tỉ lệ câu bị cắt, kết quả tách theo mẫu mới và mẫu cũ, cùng số token đã sinh rồi bỏ. Khi thử một thay đổi, hãy so trên batch đông cứng trước để chắc phép tính đúng, sau đó mới chạy đầy đủ nhiều lần để đo chất lượng. Lab bên dưới lo phần dễ tính tay: tỉ số, phần phẳng và ESS.

[[20 code]]
.title GR3 · Ba tỉ số, bốn trường hợp cắt, hai ESS
.prompt Tính tay trước: ba tỉ số của token có xác suất $0{,}20$; $0{,}25$; $0{,}30$; phần loss và cờ "phần phẳng" cho bốn cặp tỉ số với advantage; ESS của hai bộ trọng số. Sau đó đổi trọng số 9 thành 100 và đoán ESS sẽ tiến về đâu.
.explain Ba tỉ số là $1{,}2$; $1{,}25$; $1{,}5$. Bốn trường hợp cho $1{,}2$ (phẳng), $-1{,}4$ (không phẳng), $0{,}7$ (không phẳng) và $-0{,}8$ (phẳng). ESS là 4 và khoảng $1{,}714$. Cả bốn tỉ số đều ở ngoài khoảng $[0{,}8;\,1{,}2]$, nhưng chỉ một nửa mất gradient.
[[/]]

[[21 summary]]
.items
- Một tỉ số chỉ có nghĩa khi hai xác suất nói về cùng một token với cùng phần viết trước. Hãy ghi rõ đó là tỉ số giữa hai policy nào.
- Ra ngoài khoảng cắt, rơi vào phần phẳng và bị loại bỏ là ba chuyện khác nhau. Dấu của advantage quyết định chuyện thứ hai.
- ESS cho biết trọng số dồn vào ít mẫu tới đâu. Muốn biết mô hình có giỏi lên không, bạn vẫn phải đánh giá riêng.
[[/]]

[[22 reflist]]
[[/]]

## GR3.6 | Lọc mất một nửa mẫu, hay một nửa khối lượng?

Khi bộ hiệu chỉnh bỏ những token có tỉ số quá lệch, bạn nên ghi thêm hai con số bên cạnh tỉ lệ cắt. Xét ví dụ hai hành động: phân phối sinh mẫu $b=(0{,}5;0{,}5)$, phân phối đích $o=(0{,}8;0{,}2)$, chỉ giữ tỉ số trong khoảng $[0{,}5;2]$. Hai tỉ số là $1{,}6$ và $0{,}4$, nên hành động thứ hai bị bỏ. Tỉ lệ mẫu được giữ là $0{,}5$, còn tổng trọng số hiệu chỉnh được giữ là $0{,}8$. Đếm số dòng thì tưởng mất một nửa, tính theo phân phối đích thì chỉ mất một phần năm. Trường hợp ngược lại nguy hiểm hơn: một lĩnh vực có thể bị loại sạch mà ESS của phần còn lại vẫn đẹp.

Khi so hai lần cập nhật, hãy dùng cùng một bộ dòng cố định, ghi mẫu số thật và mặt nạ của các loss phụ. Nếu không còn token nào, hãy định trước: có bỏ qua actor không, optimizer có còn chạy weight decay không, bộ đếm lịch học có nhích không. [TM2](lesson:tm-selection-bias) có phép tính đầy đủ, [OP3](lesson:opt-training-step) nói thế nào là một bước optimizer có nghĩa.

## GR3.7 | Tổng nhỏ chưa chắc từng phần nhỏ

Nếu bạn cộng tín hiệu từ teacher với advantage từ phần thưởng, đừng chỉ ghi tổng. Tổng gần 0 có thể vì cả hai đều yếu, cũng có thể vì hai lực mạnh đang kéo ngược nhau. Trong ví dụ hai hành động ở [Chương 7](lesson:mimo), lực khớp theo teacher là $\ln4/4\approx0{,}35$ còn lực từ phần thưởng là $-1/4$. Cộng lại chỉ còn khoảng $0{,}10$, và nhìn con số ấy không ai đoán được hai bên đang giằng co. Hãy ghi riêng đóng góp của teacher, của phần thưởng, và của phần hiệu chỉnh hay mặt nạ, trên cùng những dòng token.

Với AdamW, bước đi thật còn phụ thuộc lịch sử gradient của optimizer. Muốn biết bước cuối cùng nghiêng về bên nào, hãy lấy tích vô hướng của từng thành phần với bước ấy, rồi đo kết quả trên tập giữ riêng. Và nhớ giới hạn của cách này: tách gradient trên một batch cố định cho biết chuyện gì xảy ra *ngay lúc này*. Sau khi mô hình sinh mẫu mới, tác động tổng cộng có thể khác.

[[29 quiz]]
.qs
Q: Log của một token chỉ ghi hai tỉ số: hiện tại chia cũ là $1{,}20$, cũ chia bản sinh mẫu là $1{,}25$. Tỉ số hiện tại chia bản sinh mẫu là bao nhiêu?
A) $2{,}45$
B) $0{,}96$
*C) $1{,}50$
D) $1{,}20$
>A) Bạn đã cộng hai tỉ số. Tỉ số ghép lại bằng tích, vì $p_{\rm old}$ ở tử của số này triệt tiêu với mẫu của số kia.
>B) Bạn đã lấy $1{,}20/1{,}25$. Hai tỉ số nối tiếp nhau qua bản cũ, nên phải nhân chứ không chia.
>D) Đó chỉ là phần mô hình đã học được. Còn phần lệch giữa engine sinh và engine huấn luyện, $1{,}25$, chưa được tính vào.
E: Theo đẳng thức tách tỉ số, $1{,}20\times1{,}25=1{,}50$, đúng bằng $0{,}30/0{,}20$ nếu ta có ba xác suất. Ai cộng hai tỉ số là đã quên rằng bản cũ nằm ở tử số này và mẫu số kia.
S: GR3.2

Q: Tỉ số hiện tại chia cũ là $1{,}4$, advantage bằng $-1$, khoảng cắt $[0{,}8;\,1{,}2]$. Token này có rơi vào phần phẳng không?
A) Có, vì tỉ số đã nằm ngoài khoảng cắt
*B) Không, phép lấy nhỏ hơn giữ lại $-1{,}4$
C) Có, vì loss đã bị cắt về đúng $-1{,}2$
D) Chưa biết, còn phải xem tỉ số với bản sinh mẫu
>A) Ra ngoài khoảng chưa có nghĩa là mất gradient. Với advantage âm, phần phẳng nằm ở phía dưới $0{,}8$, không phải phía trên $1{,}2$.
>C) Phép lấy nhỏ hơn so $-1{,}4$ với $-1{,}2$ và chọn $-1{,}4$. Bản bị cắt không được chọn, nên gradient vẫn còn.
>D) Phép cắt PPO đặt lên tỉ số hiện tại chia cũ, đã cho sẵn ở đây. Phần lệch với bản sinh mẫu được hiệu chỉnh riêng.
E: So $-1{,}4$ với $-1{,}2$ thì $-1{,}4$ nhỏ hơn, nên số hạng chưa cắt được giữ và gradient vẫn kéo xác suất xuống. Ra ngoài khoảng và rơi vào phần phẳng là hai chuyện khác nhau.
S: GR3.3

Q: Trọng số đổi từ $[1,1,1,1]$ thành $[1,1,1,9]$ và ESS giảm từ 4 xuống khoảng $1{,}71$. Điều đó cho biết gì?
*A) Sức nặng đang dồn phần lớn vào một mẫu
B) Batch chỉ còn khoảng $1{,}71$ prompt độc lập
C) Nhân mọi trọng số với 4 sẽ đưa ESS về lại 4
D) Bốn mẫu này đã phủ hết phân phối đích
>B) ESS chỉ nhìn các trọng số. Nó không biết các mẫu có độc lập không, hay có cùng một đề không.
>C) Nhân mọi trọng số với cùng một số dương thì ESS không đổi, vì tử và mẫu cùng nhân với bình phương số đó.
>D) ESS không biết gì về những hành động chưa từng được lấy mẫu. Log chỉ có những token đã xuất hiện.
E: $\mathrm{ESS}=(\sum w)^2/\sum w^2=144/84\approx1{,}71$: bốn mẫu mà sức nặng chỉ như chưa tới hai, vì mẫu có trọng số 9 lấn át. ESS không đo số mẫu độc lập và không biết những hành động nào chưa từng xuất hiện.
S: GR3.3

Q: Cùng một checkpoint, chưa bước optimizer nào, mà log-xác suất lúc học đã lệch với lúc sinh trên cùng các token. Nên kiểm tra gì trước?
A) Tăng cỡ nhóm $G$ để thống kê ổn định hơn
B) Chấm lại batch bằng bộ chấm đã khóa phiên bản
C) Giảm learning rate cho policy trôi chậm lại
*D) Vị trí token, mặt nạ, cache và độ chính xác số
>A) Cỡ nhóm ảnh hưởng tới advantage, không ảnh hưởng tới log-xác suất mà hai engine tính cho cùng một token.
>B) Chấm lại là bước sau, để tách lỗi phần thưởng. Bộ chấm không đụng tới log-xác suất của token.
>C) Chưa có bước optimizer nào nên policy chưa trôi chút nào. Learning rate không giải thích được độ lệch này.
E: Mô hình chưa học gì, nên độ lệch chỉ có thể đến từ cách hai bên tính xác suất: vị trí token, phần viết trước, mặt nạ, cache, độ chính xác số học, định tuyến MoE hay luật lấy mẫu. Sửa xong chỗ này rồi mới bàn tới phần thưởng và optimizer.
S: GR3.5
[[/]]
