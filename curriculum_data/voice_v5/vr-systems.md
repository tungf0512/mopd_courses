@lesson vr-systems | VR5 | Vận hành RLVR: Dynamic Sampling, DAPO, Length Bias & Accounting
@sig meaning.h3.p.p.anim.conceptlab.h3.p.formula.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.code.summary.reflist.h3.p.reflist.p.p.h3.p.p.h3.p.p.h3.p.quiz
@title
Vận hành RLVR: lọc nhóm, DAPO, độ dài và tính chi phí cho đủ
@short
Vận hành rollout và DAPO
@lede
Một nhóm bốn câu trả lời toàn sai chẳng dạy được gì, nên ta bỏ nó đi. Quyết định nhỏ ấy lặng lẽ đổi cả bộ đề mà mô hình được học, lẫn hóa đơn GPU cuối tháng.
@studio
- Bốn thay đổi của DAPO, mỗi thay đổi chạm vào đâu: dữ liệu, loss, trọng số hay phần thưởng? Giải thích từng cái bằng một câu, không dùng công thức.
- Tự suy $q(p)=1-p^G-(1-p)^G$ rồi tính tỉ lệ hai loại đề sau khi lọc. Tính tiếp hai cách lấy trung bình loss trong bài và nói vì sao chúng khác nhau.
- Viết quy tắc dừng cho bộ lấy mẫu và vẽ một bảng theo dõi. Nhìn vào bảng, làm sao phân biệt ba chuyện: mô hình lách bộ chấm, câu trả lời bị cắt, và bộ sinh đã đổi phiên bản?
@body

[[0 meaning]]
.why Phần lớn chi phí của RLVR nằm ngoài bước cập nhật: sinh, chấm, lọc, sinh lại. Những quyết định vận hành ở đó còn đổi luôn thứ mô hình được học. Bài này tập cho bạn nhìn một công thức huấn luyện qua bốn câu hỏi: học trên đề nào, mỗi token nặng bao nhiêu, thưởng cho điều gì, và tốn hết bao nhiêu.
.learn
- Tính xác suất một nhóm có cả đúng lẫn sai, và phân phối đề còn lại sau khi lọc.
- Xếp bốn thay đổi của DAPO theo chỗ chúng tác động, thay vì học thuộc như một công thức bắt buộc.
- Tính hai cách lấy trung bình loss, và xử lý có chủ đích các câu bị cắt cùng mặt nạ.
- Lập bảng theo dõi và quy tắc dừng khi phải sinh lại quá nhiều hoặc bộ chấm gặp lỗi.
.pre VR4 về mốc lấy từ trong nhóm, TM1 về độ lệch giữa lúc sinh và lúc học. A1 và A2 sẽ bàn về độ khó và cách chọn đề, U3 về hai engine.
.next VR6 về đánh giá độc lập; FW3 đọc một bản cài đặt cụ thể.
[[/]]

## VR5.1 | Một bước optimizer thật ra tốn bao nhiêu?

Hai nhóm cùng khoe "đạt kết quả sau 500 bước". Nhóm thứ nhất sinh 4 câu cho mỗi đề và giữ hết. Nhóm thứ hai sinh rồi bỏ hai phần ba. Số bước giống nhau, hóa đơn thì khác xa.

Đằng sau mỗi bước cập nhật là hàng nghìn token được sinh, nhiều lượt gọi bộ chấm, và cả những nhóm bị loại chưa từng chạm tới loss. Vì vậy hãy đo trọn vòng: chọn đề, sinh, chấm, lọc, tạo batch, cập nhật, đánh giá. Cụ thể là số token đã sinh, số token được giữ, thời gian chấm, số lần sinh lại, và thời gian thực nếu bạn đã chạy thật.

Mỗi khâu cũng cần một điều kiện mà bạn kiểm tra được từ log. Nhóm có đủ $G$ câu của cùng một đề, do cùng một policy sinh? Phần thưởng có ghi phiên bản bộ chấm? ERROR có bị lẫn vào FAIL? Mặt nạ có đúng, và log-xác suất cũ có gắn đúng token?

Khi huấn luyện bất đồng bộ, câu trả lời trong một nhóm có thể đến từ vài phiên bản mô hình, như câu dài được viết qua ba vòng ở [KC3](lesson:kc-partial-rollouts). Lúc ấy chúng không còn là các mẫu độc lập từ cùng một policy, và bạn phải nói rõ đã xử lý ra sao. Ghi một cờ `async` là chưa đủ. Hãy ghi phiên bản checkpoint và thời điểm sinh để tính được dữ liệu cũ bao nhiêu.

[[4 anim]]
% scene=curriculum id=anim-vr-systems-1
.lens Đề vừa sức cho hai câu trả lời dễ khác nhau nhất. Khi kỹ năng tăng, đề nào đi vào và đề nào rời khỏi vùng ấy?
[[/]]

[[5 conceptlab]]
% model=cost id=vr-systems-lab-1
.lens Thêm máy thì thời gian chờ giảm, nhưng tổng giờ máy phải trả có giảm không? Tăng chi phí liên lạc giữa các máy rồi so hai con số.
[[/]]

## VR5.2 | Bỏ những nhóm không dạy được gì

VR4 đã cho thấy: trong GRPO, nhóm toàn đúng hoặc toàn sai cho advantage bằng 0, vì câu nào cũng bằng đúng trung bình nhóm. Dynamic sampling bỏ các nhóm ấy và chỉ giữ nhóm có **cả đúng lẫn sai**. Vậy một nhóm có bao nhiêu cơ hội được giữ?

Giả sử mỗi câu trả lời cho đề này đúng với xác suất $p$, các câu độc lập. Nhóm $G$ câu toàn đúng với xác suất $p^G$, toàn sai với xác suất $(1-p)^G$. Phần còn lại chính là thứ ta cần:

[[8 formula]]
% công thức (giữ nguyên): q(p)=1-p^G-(1-p)^G
.cap Lấy 1, trừ khả năng cả nhóm đúng, trừ tiếp khả năng cả nhóm sai.
[[/]]

Với $G=4$: đề vừa sức, $p=0{,}5$, cho $q=0{,}875$. Đề khó, $p=0{,}1$, cho $q=0{,}3438$. Đề mà mô hình luôn đúng hoặc luôn sai cho $q=0$, không bao giờ được giữ. Nếu các câu trả lời phụ thuộc nhau, hay $p$ thay đổi trong lúc lấy mẫu, thì phải tính lại.

Từ đây có hai hệ quả. Một là bộ đề mà mô hình học đã đổi: đề $x$ giờ xuất hiện với tần suất tỉ lệ với $D(x)\,q(p_x)$, nghiêng về các đề có độ khó vừa phải. Bạn tưởng mình đang làm một tối ưu kỹ thuật, thật ra đã đặt ra một giáo trình.

Hai là chi phí. Với một đề cố định, để có một nhóm được giữ, trung bình phải sinh $1/q$ nhóm. Đây là thời gian chờ geometric ở [M1](lesson:math-dist): mỗi lượt thành công với xác suất $q$ thì trung bình phải thử $1/q$ lượt. Ở $p=0{,}1$ con số ấy khoảng $2{,}91$ nhóm. Khi trộn nhiều đề, đừng lấy trung bình của các $1/q$ một cách máy móc. Chi phí thật phụ thuộc tỉ lệ được giữ chung và quy tắc sinh lại, như ta sẽ thấy ở mục 8.

## VR5.3 | Đọc DAPO bằng bốn câu hỏi

Bỏ nhóm đồng điểm là một trong bốn thay đổi làm nên tên tuổi của DAPO. Chép cả bốn thì dễ, nhưng hỏi mỗi thay đổi chạm vào đâu sẽ có ích hơn, vì chúng không nằm cùng một chỗ.

- **Nới ngưỡng clip phía trên** đổi loss thay thế. Khoảng cắt tỉ số ở VR4.6 giờ có ngưỡng trên và ngưỡng dưới khác nhau, nên token được thưởng có thể đi xa hơn. Điều này chưa bảo đảm entropy sẽ tăng ở mọi nhiệm vụ.
- **Dynamic sampling** đổi dữ liệu đi vào cập nhật và chi phí để lấy đủ batch, như vừa tính.
- **Lấy trung bình loss theo token** đổi trọng số giữa câu dài và câu ngắn.
- **Xử lý riêng câu quá dài** đổi phần thưởng, cụ thể là cách giới hạn độ dài tác động lên điểm.

Vậy có một thay đổi ở loss, một ở dữ liệu, một ở trọng số và một ở phần thưởng. Khi điểm tăng sau khi bật cả bốn, bạn chưa biết cái nào có công. Muốn biết thì giữ ba cái còn lại, tắt từng cái, và đo bằng một bộ đánh giá độc lập. [CS1](lesson:cs-ablation-design) còn nhắc rằng hai thay đổi có thể chỉ có ích khi đi cùng nhau, nên tắt từng cái chưa kể hết câu chuyện.

Bốn thay đổi ấy đã được thử trong thiết lập của báo cáo, chứ RLVR không đòi phải có chúng. Nếu muốn làm lại đúng như họ, hãy đọc cấu hình và mã nguồn ở đúng phiên bản. Trên mạng có nhiều biến thể cùng mang tên DAPO, và trộn hệ số của bản này với bản kia thì được một thứ chưa ai thử.

## VR5.4 | Mỗi câu một phiếu, hay mỗi token một phiếu?

Thay đổi thứ ba của DAPO đáng tính tay một lần, vì nó nấp sau một phép chia. Có hai câu trả lời. Câu A có hai token, mỗi token loss 2. Câu B có sáu token, mỗi token loss 1.

Cách thứ nhất, mỗi câu một phiếu: trung bình của A là 2, của B là 1, lấy trung bình hai câu được $(2+1)/2=1{,}5$. Cách thứ hai, mỗi token một phiếu: tổng loss là $2\times2+6\times1=10$, chia cho 8 token được $1{,}25$.

Không cách nào sai, chúng trả lời hai câu hỏi khác nhau. [SF3](lesson:sft-packing) đã gặp đúng cặp này khi ghép các ví dụ SFT, và [KC3](lesson:kc-partial-rollouts) gặp lại khi một câu bị cắt đoạn: dữ liệu y nguyên, chỉ mẫu số đổi. Khi mỗi token một phiếu, câu B dài gấp ba nên có tiếng nói gấp ba. Bạn muốn câu dài nặng hơn hay không là một lựa chọn thiết kế, và nên được ghi ra trong báo cáo. Lấy trung bình theo token là lựa chọn của DAPO.

Mẫu số cũng là chỗ hay có lỗi. Chỉ đếm những token mô hình tự sinh, bỏ prompt, padding và kết quả công cụ. Nếu một câu trả lời rỗng, mẫu số bằng 0. Đừng lặng lẽ thay nó bằng 1 cho khỏi lỗi, vì như thế bạn giấu mất một batch hỏng. Hãy báo lỗi, hoặc bỏ qua theo một quy tắc có ghi lại.

Và nhớ rằng đổi độ dài tối đa sẽ đổi cùng lúc số token lẫn tỉ lệ câu bị cắt. Lúc đó loss trung bình của hai lần chạy không còn so được với nhau.

[[16 anim]]
% scene=packing id=anim-vr-systems-2
.lens Các câu dài ngắn được xếp chung vào một batch. Ô nào được tính vào mẫu số, ô nào chỉ là chỗ trống?
[[/]]

## VR5.5 | Hết giấy giữa chừng, và chuyện thưởng nhầm chỗ

Một học sinh làm đúng hướng nhưng trống đánh trước khi viết được đáp số. Một học sinh khác nộp bài sớm với đáp số sai. Cho cả hai 0 điểm thì cũng được, nhưng đừng ghi vào sổ là họ mắc cùng một lỗi.

Câu trả lời bị cắt vì chạm giới hạn token cũng vậy. Quy ước có thể cho nó 0 điểm, hoặc có cách thưởng riêng, miễn là bạn ghi lý do cắt và thống kê tách riêng. Phạt nặng mọi câu chạm giới hạn có thể phạt trúng lời giải đang đi đúng. Còn nếu bỏ chúng khỏi mẫu số khi đánh giá, độ chính xác trông cao hơn, vì những đề khó thường là những đề cần viết dài.

Chuyện thứ hai là phần thưởng gộp nhiều thành phần. Giả sử tổng gồm độ chính xác cộng với $0{,}2$ lần điểm định dạng. Sau huấn luyện, độ chính xác vẫn $0{,}4$, còn điểm định dạng tăng từ $0{,}5$ lên $1$. Tổng tăng $0{,}2\times0{,}5=0{,}1$. Đồ thị đi lên rất đẹp, trong khi mô hình chưa giải thêm được bài nào. Vì vậy hãy vẽ từng thành phần thành một đường riêng.

Thêm phạt độ dài cũng phải cẩn thận. Nếu trọng số quá lớn, một câu cụt lủn vô nghĩa lại có lợi hơn một lời giải đầy đủ. Hãy so tỉ lệ làm đúng dưới cùng ngân sách token, và xem phân bố độ dài riêng cho câu đúng, riêng cho câu sai.

## VR5.6 | Bảng theo dõi để tìm nguyên nhân

Điểm huấn luyện tăng, điểm trên bộ đánh giá độc lập giảm. Phản xạ của nhiều người là hạ learning rate. Trước khi vặn nút, hãy nhìn xem bảng theo dõi nói gì.

Một bảng dùng được nên có phân bố phần thưởng, tỉ lệ nhóm có cả đúng lẫn sai, tỉ lệ ERROR và INVALID, độ chính xác trên dữ liệu độc lập, entropy (cùng một định nghĩa từ đầu tới cuối), KL nếu có dùng, tỉ số xác suất và tỉ lệ bị clip, chuẩn gradient, độ dài câu và tỉ lệ bị cắt.

Với tình huống ở trên, các nghi phạm theo thứ tự là: mô hình lách được bộ chấm, dữ liệu bị rò rỉ, trọng số các thành phần phần thưởng, và phân phối đề đã lệch. Mỗi nghi phạm để lại dấu vết ở một đường khác nhau. Riêng entropy, đừng lấy nó làm đích: cao có thể vì mô hình đang nói lung tung, thấp có thể vì nó đã tự tin một cách có lý.

Bảng theo dõi cần đi cùng **quy tắc dừng**. Nếu quá nhiều ERROR, dừng batch. Nếu sinh lại mãi vẫn không đủ nhóm có cả đúng lẫn sai, dừng ở số lần đã định, dùng batch thiếu hoặc bỏ, rồi báo cả phần còn thiếu lẫn chi phí đã tốn. Hai cách không nên chọn là lặp vô hạn, và lặng lẽ hạ tiêu chuẩn cho log trông đẹp. Bài tập của bạn là viết hai quy tắc ấy thành lời, với con số cụ thể.

[[23 code]]
.title VR5 · Tỉ lệ giữ nhóm và sổ chi phí
.prompt Với $G=4$, hãy tính $q$ và $1/q$ tại $p=0$, $0{,}1$, $0{,}5$, $1$. Tính hai cách lấy trung bình cho loss $[2,2]$ và $[1,1,1,1,1,1]$. Cuối cùng, có hai nhóm: nhóm toàn sai dài 10 và 12 token, nhóm một đúng một sai dài 8 và 11 token. Đã sinh bao nhiêu token, giữ được bao nhiêu, gọi bộ chấm mấy lần?
.explain Tỉ lệ giữ là $0{,}3438$ và $0{,}875$; ở hai đầu $p=0$ và $p=1$ không có $1/q$ vì chẳng nhóm nào được giữ. Hai trung bình là $1{,}5$ và $1{,}25$. Sổ chi phí ghi 41 token đã sinh, 19 token được giữ, 4 lượt chấm: chưa tới một nửa số token tới được bước học. Đây là phép tính trên số tự đặt, không đo tốc độ GPU nào.
[[/]]

[[24 summary]]
.items
- Chỉ giữ nhóm có cả đúng lẫn sai sẽ đổi phân phối đề mà mô hình học, và phần bị bỏ vẫn phải tính tiền.
- Lấy trung bình theo câu và theo token cho hai trọng số khác nhau. Hãy chọn có chủ đích và ghi lại.
- Tổng phần thưởng tăng có thể chỉ do định dạng. Tách từng thành phần, đếm câu bị cắt, và luôn có độ chính xác đo độc lập.
[[/]]

[[25 reflist]]
[[/]]

## VR5.7 | Học cùng video của Nathan Lambert

Bài giảng về cài đặt RL là chỗ để bạn thấy mặt nạ, cách gộp loss và rollout nằm ở đâu trong mã. Câu hỏi khởi động: những nhóm bị lọc bỏ có được tính vào số token đã sinh không?

[[28 reflist]]
[[/]]

Khi xem, mỗi lần gặp một phép chia trong mã, hãy hỏi mẫu số là số câu, số token, hay số nhóm.

Câu hỏi mẫu số còn khó hơn khi loss được tính trên nhiều máy. Nếu mỗi máy có số token khác nhau, trung bình của các trung bình từng máy sẽ lệch khỏi trung bình theo token của cả batch. [PG5](lesson:pg-weighting) suy ra trọng số đúng cho từng trường hợp.

## VR5.8 | Sinh lại theo cách nào, bộ đề đổi theo cách ấy

Quay lại món nợ ở mục 2. Có hai loại đề, trong kho mỗi loại chiếm một nửa. Loại vừa sức có tỉ lệ giữ $0{,}875$, loại khó có tỉ lệ giữ $0{,}3438$. Cùng một bước lọc, có hai cách sinh lại.

Cách một: nhóm nào bị bỏ thì **bốc đề mới**. Khi đó loại vừa sức chiếm

$$\frac{0{,}875}{0{,}875+0{,}3438}\approx71{,}8\%$$

số nhóm được giữ, loại khó chỉ còn khoảng $28{,}2\%$. Kho đề 50/50 đã thành gần 72/28.

Cách hai: mỗi đề có một suất, sinh lại **chính đề đó** cho tới khi được. Tỉ lệ 50/50 được giữ nguyên, nhưng mỗi suất của loại khó tốn trung bình khoảng $2{,}91$ nhóm, chưa kể các câu khó thường dài ngắn khác nhau.

Không có cách nào miễn phí: bạn trả bằng sự thay đổi của bộ đề, hoặc trả bằng tiền sinh. Nếu đặt giới hạn số lần sinh lại, hãy báo bao nhiêu đề bị bỏ ở mỗi loại và còn thiếu bao nhiêu nhóm. Hãy đếm bốn thứ riêng nhau: token đã sinh, câu đã xong, câu mà bộ chấm chấm được, token thật sự vào loss. [GR1](lesson:gr-group-design) suy kỹ cơ chế giữ nhóm, còn [GR3](lesson:gr-update-audit) lần theo log qua các tầng cập nhật.

:::far Không lọc thì mô hình có học 50/50 không?
Xét riêng số hạng phần thưởng. Không lọc, cứ 1.000 nhóm mỗi loại thì 875 nhóm vừa sức và khoảng 344 nhóm khó có gradient, phần còn lại góp 0. Tỉ lệ ấy cũng là 72/28. Vậy cách một chỉ bỏ những số 0 khỏi mẫu số, hướng cập nhật trung bình vẫn như khi không lọc. Cách hai mới đổi trọng số: mỗi loại được nhân thêm $1/q$ của nó, nên đề khó nặng lên. Nếu loss còn số hạng KL thì phải tính lại, vì KL có gradient ở cả nhóm đồng điểm.
:::

## VR5.9 | Cùng số token sinh ra, khác số token được học

Hai lần chạy cùng sinh một triệu token. Lần đầu giữ lại 80%, lần sau giữ 40%. Chúng có cùng ngân sách không? Cùng ngân sách sinh, nhưng lượng tín hiệu mà mô hình nhận được khác hẳn. Vì thế báo cáo nên có đủ: token đã sinh, token đã chấm, token được giữ, tổng trọng số hiệu chỉnh off-policy, và tỉ lệ giữ của từng miền.

Tỉ lệ giữ cao hơn cũng chưa có nghĩa là tốt hơn. Có thể bộ lọc chỉ đang giữ những đề dễ hơn, hoặc phân phối phần thưởng đã đổi.

Với hệ thống tạm dừng rồi chạy tiếp, một câu trả lời có thể gồm nhiều đoạn do nhiều phiên bản sinh, nên log-xác suất phải gắn theo từng đoạn. [TM1](lesson:tm-policy-laws) giải thích cách phân rã này, [TM2](lesson:tm-selection-bias) phân biệt đếm số lượng với cộng trọng số. Còn khi đánh giá, hãy dùng bộ đề **chưa qua lọc**. Nếu mô hình sút đi ở đúng vùng mà bộ lọc đã bỏ, chỉ bộ đề ấy mới cho bạn thấy.

## VR5.10 | Máy nhanh nói nhiều hơn máy chậm

Còn một kiểu lọc mà không ai cố ý đặt ra. Một máy chuyên miền Nhanh, mỗi việc mất 1 giây. Một máy chuyên miền Chậm, mỗi việc mất 4 giây. Cả hai chạy liên tục. Sau 8 giây, bạn có 8 kết quả từ miền Nhanh và 2 từ miền Chậm.

Nếu cứ có kết quả là đem học, mỗi kết quả tính như nhau, tỉ lệ sẽ là 80/20, dù bạn định trộn 50/50. Không dòng mã nào sai cả, chỉ là tốc độ hoàn thành đã tự quyết định dữ liệu. Đặt hạn mức cho từng miền, dùng bộ đệm hay hàng chờ chung sẽ cho những kết quả khác, nên hãy đếm trước rồi hãy chọn cách sửa. Trong cùng một miền cũng có chuyện này: bỏ những việc chạy quá lâu là bỏ bớt đề khó và câu dài.

Hãy đếm riêng số việc đã gửi, đã xong, được nhận, được giữ và được dùng, kèm phiên bản policy. Một việc quá giờ vẫn đã tốn máy; loại nó khỏi mẫu số là bạn đang đo một đại lượng khác. [NE2](lesson:ne-scheduling) bàn về lịch chạy, độ cũ và sự chọn lọc này. [NE1](lesson:ne-efficiency) chỉ cách đo chi phí để đạt một mức chất lượng, vì máy bận suốt ngày chưa chắc mô hình đã học tốt.

[[39 quiz]]
.qs
Q: Với $G=4$, $p=0{,}5$ và các câu độc lập, xác suất để nhóm có cả câu đúng lẫn câu sai là bao nhiêu?
A) $0{,}5$
B) $0{,}25$
*C) $0{,}875$
D) $1$
E: $1-0{,}5^4-0{,}5^4=1-0{,}125=0{,}875$.

Q: Loss của câu A là $[2,2]$, của câu B là $[1,1,1,1,1,1]$. Trung bình theo câu và trung bình theo token lần lượt là bao nhiêu?
*A) $1{,}5$ và $1{,}25$
B) $1{,}25$ và $1{,}5$
C) $2$ và $1$
D) Hai cách bằng nhau
E: Theo câu: $(2+1)/2=1{,}5$. Theo token: $10/8=1{,}25$, thấp hơn vì câu B dài hơn và có loss nhỏ hơn.

Q: Tổng phần thưởng tăng, nhưng tách ra thì chỉ điểm định dạng tăng, độ chính xác đứng yên. Bạn viết gì vào báo cáo?
A) Khả năng suy luận đã tăng theo phần thưởng
B) Từ nay chỉ cần theo dõi tổng phần thưởng
C) Mọi câu trả lời đều đã đúng nội dung
*D) Mô hình viết đúng định dạng hơn, chưa thấy giải đúng nhiều hơn
E: Tổng có thể đi lên nhờ bất kỳ thành phần nào. Nói về khả năng giải bài thì phải nhìn vào độ chính xác.

Q: Đã dùng hết số lần sinh cho phép mà vẫn thiếu nhóm có cả đúng lẫn sai. Bộ lấy mẫu nên làm gì?
A) Sinh tiếp cho tới khi đủ
*B) Dừng theo quy tắc đã định, báo phần thiếu và chi phí
C) Xóa các lượt sinh không dùng khỏi log
D) Tự giảm $G$ để dễ đủ hơn
E: Có những đề mà $q$ gần 0, sinh tiếp có thể không bao giờ xong. Tự đổi $G$ thì cả ý nghĩa của nhóm cũng đổi mà không ai biết.
[[/]]
