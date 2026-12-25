@lesson rs-cot | RS1 | Chain-of-thought: Khi Nào Nghĩ Thành Lời Thì Đúng Hơn
@sig meaning.h3.p.p.p.anim.h3.p.p.formula.p.p.p.h3.p.p.h3.p.formula.p.p.p.h3.p.p.p.anim.h3.p.formula.p.p.p.h3.p.p.h3.p.ul.p.code.conceptlab.summary.reflist.quiz
@title
Chain-of-thought: khi nào nghĩ thành lời thì đúng hơn
@short
Khi nào nên nghĩ thành lời?
@lede
Mỗi bước nháp đúng 98%, nghe đã rất chắc, vậy mà bài 40 bước chỉ đúng 45%. Tờ nháp cho mô hình thêm sức tính, và cũng cho nó thêm chỗ để sai.
@studio
- Một bạn nói: "Cứ bảo mô hình nghĩ từng bước là đúng hơn." Dùng $4999+5001$ và một câu tra cứu dễ để chỉ ra khi nào câu ấy đúng, khi nào sai.
- Mỗi bước đúng với xác suất $0{,}95$. Tính xác suất đúng của lời giải 10 bước, rồi tính lại khi soát bắt được 60% số lỗi. Nếu trả lời thẳng đúng $q=0{,}5$ thì nháp tối đa bao nhiêu bước vẫn còn lợi?
- Bạn có 500 câu hỏi của khách, gồm tra cứu, tính tiền và so sánh gói dịch vụ. Lên kế hoạch đo để quyết định loại câu nào được nháp, với trần chi phí cho trước.
@body

[[0 meaning]]
.why Bật chế độ nghĩ cho mọi câu là cách dễ nhất, và thường cũng đắt nhất. Bài này cho bạn một mô hình nhỏ, tính được bằng tay, để biết câu nào đáng nháp, nháp bao nhiêu bước thì còn lợi, và khi nào nên soát lại.
.learn
- Giải thích vì sao viết bước trung gian cho mô hình thêm bước tính nối tiếp.
- Tính xác suất đúng của lời giải $n$ bước, có và không có soát lại.
- Quyết định câu nào đáng nháp dựa trên điểm được thêm và số token phải trả.
.pre N6 giới thiệu CoT và bỏ phiếu, F7 về một khối Transformer, S2 về chi phí sinh từng token.
.next RS2 hỏi lời giải viết ra có thật là nguyên nhân của đáp án; RS3 dùng ngân sách nháp để tìm kiếm nhiều nhánh.
[[/]]

## RS1.1 | Cộng 4999 với 5001 mà không được nháp

Hãy đọc to đáp án của $4999+5001$, từ trái sang phải, chữ số nào nghĩ ra là phải nói ngay. Chữ số đầu tiên là 1. Đổi 5001 thành 5000 thì tổng còn 9999, và chữ số đầu tiên thành 9. Vậy muốn nói đúng chữ **đầu tiên**, bạn phải biết chuyện gì xảy ra ở cột **cuối cùng**, rồi mang số nhớ qua cả bốn cột.

Trên giấy, bạn làm ngược lại: cộng từ hàng đơn vị, viết từng chữ số, ghi số nhớ ở góc. Cột nào cũng chỉ là phép cộng hai chữ số. Mô hình ngôn ngữ cũng phải viết từ trái sang phải, và bắt nó trả lời ngay thì nó ở đúng thế khó ấy. **Chain-of-thought** (CoT), tức viết các bước trung gian trước khi viết đáp án, trả lại cho nó tờ giấy.

[N6](lesson:n-reason) đã giới thiệu CoT cùng con đường tới các reasoning model. Bài này hỏi kỹ hơn: tờ nháp giúp ở chỗ nào, khi nào nó gây hại, và mỗi dòng giá bao nhiêu.

[[5 anim]]
% scene=rs1pad id=anim-rs-cot-1
.lens Mạng chạy nhiều lần nối tiếp nhau. Nhìn token nháp chuyển kết quả của lần chạy trước sang lần chạy sau, rồi thử mạng 10 lớp để thấy khi nào không cần nháp.
[[/]]

## RS1.2 | Số lớp có hạn, số bước nối tiếp cũng vậy

Ở [F7](lesson:g1-block), vector của một token đi qua chồng khối từ dưới lên, khối nào cũng đọc sổ rồi ghi thêm. Khối thứ năm dùng được điều khối thứ tư vừa ghi, nhưng khối thứ tư không thể chờ khối thứ năm. Những việc phải làm **lần lượt**, việc sau cần kết quả của việc trước, vì thế bị giới hạn bởi số khối. Đề dài thêm mà số khối vẫn thế.

Lấy một mô hình đồ chơi: mỗi lần chạy làm được nhiều nhất 4 bước nối tiếp, còn bài cần 10 bước. Trả lời thẳng thì chỉ có một lần chạy, xong 4 bước và phải đoán phần còn lại. Cho viết nháp thì lần chạy thứ nhất làm 4 bước rồi ghi kết quả thành token, lần thứ hai đọc token ấy và làm tiếp 4 bước, lần thứ ba làm nốt 2 bước. Ba lần chạy, $4+4+2=10$.

[[9 formula]]
% công thức (giữ nguyên): \text{số lần chạy}=\left\lceil\frac{n}{D}\right\rceil=\left\lceil\frac{10}{4}\right\rceil=3
.cap Chia số bước bài cần cho số bước mỗi lần chạy làm được, rồi làm tròn lên.
[[/]]

Ở đây $n$ là số bước bài cần, $D$ là số bước mỗi lần chạy làm được. Đây là vòng tự hồi quy ở [TF1](lesson:tf-architectures): token vừa viết trở thành đầu vào của lần chạy sau. Trọng số giữ nguyên, chỉ có đường tính dài ra.

[Feng và cộng sự](https://arxiv.org/abs/2305.15408) chứng minh một phiên bản chặt chẽ của ý này. Transformer có độ sâu cố định không viết thẳng được đáp án cho một số bài số học và giải phương trình, trừ khi kích thước mô hình tăng cực nhanh theo độ dài đề. Được viết lời giải từng bước thì một mô hình kích thước cố định làm được.

Bạn nào rành phần cứng có thể cãi: mạch cộng trong CPU tính số nhớ song song, đâu cần đi từng cột. Đúng vậy. Phép cộng có cách làm nông hơn, nhưng chẳng có gì bảo đảm mô hình học được cách ấy từ dữ liệu. Số bước $n$ phụ thuộc vào cách mà mô hình biết, và đó là lý do ta phải đo thay vì chỉ nhìn đề.

## RS1.3 | Token nháp có phải chỉ là thêm thời gian tính?

Bằng chứng thực nghiệm đến theo ba chặng. [Nye và cộng sự](https://arxiv.org/abs/2112.00114) huấn luyện Transformer viết các bước vào một vùng nháp (scratchpad), và thấy nó cộng số dài, chạy chương trình khá hơn nhiều. [Wei và cộng sự](https://arxiv.org/abs/2201.11903) bỏ luôn phần huấn luyện: vài ví dụ có lời giải trong prompt là đủ, với mô hình lớn. [Kojima và cộng sự](https://arxiv.org/abs/2205.11916) bỏ nốt ví dụ, chỉ thêm câu "hãy nghĩ từng bước". Với một bản InstructGPT, độ chính xác trên bộ toán MultiArith tăng từ 17,7% lên 78,7%, trên GSM8K từ 10,4% lên 40,7%.

Rất dễ nghĩ rằng cứ sinh thêm token là khôn hơn, vì mỗi token là một lần chạy qua mạng. [Lanham và cộng sự](https://arxiv.org/abs/2307.13702) thử thẳng điều này: thay lời giải bằng những chuỗi dấu chấm lửng dài ngắn khác nhau. Số lần chạy vẫn tăng, còn độ chính xác thì không, trên mô hình họ dùng. Trong ví dụ $4+4+2$ cũng vậy. Lần chạy thứ hai chỉ đi tiếp được nhờ **đọc được kết quả** lần thứ nhất ghi lại. Một dấu chấm không chở theo kết quả nào.

## RS1.4 | Mỗi bước đúng 98%, cả bài đúng bao nhiêu?

Tờ nháp cho thêm bước, và mỗi bước thêm vào lại là một cơ hội sai. Giả sử mỗi bước đúng với xác suất $p$ khi các bước trước đã đúng, và sai một bước là hỏng cả bài. Muốn cả bài đúng thì bước nào cũng phải đúng:

[[18 formula]]
% công thức (giữ nguyên): P(\text{đúng cả bài})=p^{\,n}
.cap Nhân $p$ với chính nó $n$ lần, mỗi bước một thừa số.
[[/]]

Lấy $p=0{,}98$, nghe đã rất cao. Với $n=10$, ta có $0{,}98^{10}\approx0{,}817$. Với $n=40$, chỉ còn $0{,}98^{40}\approx0{,}446$. Từng bước gần như không sai, vậy mà quá nửa số bài dài bị hỏng.

:::slow Sao không lấy 100% trừ dần?
Cho 100 bài, bước nào cũng làm hỏng 10% số bài còn đúng. Sau bước một còn 90. Bước hai làm hỏng 10% của 90, tức 9 bài, còn 81. Bước ba làm hỏng khoảng 8 bài nữa, còn chừng 73. Phép nhân cho đúng con số ấy: $0{,}9^3=0{,}729$. Trừ thẳng ba lần 10% thì ra 70, vì đã tính cả những bài hỏng từ trước.
:::

Tính ngược lại: muốn bài 40 bước đúng 90%, mỗi bước cần đúng $0{,}9^{1/40}\approx0{,}9974$. Tỉ lệ lỗi mỗi bước phải giảm từ 2% xuống chừng 0,26%, gần tám lần.

Phép nhân này dựa vào cụm "khi các bước trước đã đúng". [RM6](lesson:rm-process) gặp đúng chuyện ấy khi nhân điểm từng bước: tích chỉ có nghĩa nếu từng thừa số là xác suất có điều kiện. Bài thật còn rối hơn: có bước sai mà không ảnh hưởng đáp án, có lỗi được sửa ngay ở dòng dưới.

## RS1.5 | Soát lại từng bước, hay làm lại cả bài?

Cách thứ nhất để cứu chuỗi dài là soát. Giả sử sau mỗi bước, mô hình đọc lại, bắt và sửa được 80% số lỗi. Xác suất đúng của mỗi bước lên $0{,}98+0{,}02\times0{,}8=0{,}996$. Bài 40 bước nhảy từ $0{,}446$ lên $0{,}852$.

Ta vừa cho không một điều: soát lại không bao giờ phá bước đang đúng. Theo hai con số của [SD9](lesson:sd-refinement), đó là $a=0{,}8$ (sửa được bước sai) và $b=1$ (giữ được bước đúng). Mô hình hay đổi ý có $b$ thấp hơn, và khi ấy soát nhiều có thể làm bài tệ đi.

Cách thứ hai là viết năm lời giải rồi bỏ phiếu như ở [SD6](lesson:sd-decisions). Giả sử năm lần độc lập và các đáp án sai không trùng nhau, chỉ cần hai lời giải đúng là đáp án đúng thắng. Xác suất ấy là $0{,}737$. Trong ví dụ này, soát vừa hơn điểm vừa rẻ hơn: gấp đôi số token, so với gấp năm. Đổi các giả định thì thứ tự có thể đổi, giống câu hỏi 400 token ở N6.6. [RS3](lesson:rs-search) sẽ ghép hai ý lại, vừa thử nhiều nhánh vừa chấm dọc đường.

[[26 anim]]
% scene=rs1chain id=anim-rs-cot-2
[[/]]

## RS1.6 | Khi nào nháp làm kết quả tệ đi?

Gọi $q$ là xác suất đúng khi trả lời thẳng. Theo mô hình đồ chơi, nháp có lợi khi:

[[29 formula]]
% công thức (giữ nguyên): p^{\,n}>q\quad\Longleftrightarrow\quad n<\frac{\ln q}{\ln p}
.cap Vế trái so nháp với trả lời thẳng. Vế phải đổi nó thành một ngưỡng số bước; dấu bất đẳng thức quay chiều vì $\ln p$ âm.
[[/]]

Câu khó có $q=0{,}10$ và cần 10 bước: nháp được $0{,}817$, lời to. Câu dễ có $q=0{,}97$ mà bị bắt viết 2 bước: $0{,}98^2\approx0{,}960$, thấp hơn trả lời thẳng. Với $q=0{,}97$ thì ngưỡng là $1{,}5$ bước, nghĩa là viết tới bước thứ hai đã lỗ. Với $q=0{,}5$, ngưỡng lên tới 34 bước.

:::far Lời giải cũng có chu kỳ bán rã
Con số 34 bước còn có một nghĩa khác: đó là lúc một nửa số lời giải đã hỏng. Chất phóng xạ phân rã theo đúng công thức này, mỗi khoảng thời gian mất một tỉ lệ cố định của phần còn lại. Khâu soát nâng $p$ từ $0{,}98$ lên $0{,}996$ thì chu kỳ bán rã kéo dài từ 34 lên khoảng 173 bước. Tỉ lệ lỗi mỗi bước giảm năm lần, chu kỳ dài ra gần năm lần.
:::

Thực nghiệm cũng nghiêng về hướng này. [Sprague và cộng sự](https://arxiv.org/abs/2409.12183) gom hơn 100 bài báo và tự chạy 14 mô hình trên 20 bộ dữ liệu. CoT giúp rõ ở toán và lô-gic, các loại câu khác được lợi ít hơn nhiều. Trong bảng của Lanham, bộ toán AQuA tăng từ 28% lên 43%, bộ câu dễ của ARC đứng yên ở 96%, còn HellaSwag, một bộ chọn câu nối tiếp cho hợp lý, giảm từ 71% xuống 66%.

Có những việc mà nói thành lời lại vướng. Bạn nhận ra mặt người quen trong chớp mắt, nhưng thử tả bằng chữ rồi nhận lại theo lời tả xem. [Liu và cộng sự](https://arxiv.org/abs/2410.21333) lấy sáu việc mà tâm lý học cho thấy con người càng suy nghĩ càng làm kém. Ở ba trong sáu việc, CoT cũng làm mô hình tụt điểm rõ rệt.

## RS1.7 | Mỗi dòng nháp giá bao nhiêu?

Token nháp vẫn là token. Ở [S2](lesson:sys-inference), mỗi token lúc decode là một lượt đọc toàn bộ trọng số, và các token ấy phải ra lần lượt. Giả sử đáp án tốn 10 token, mỗi bước nháp tốn 15 token, máy sinh 50 token mỗi giây. Trả lời thẳng mất 0,2 giây. Nháp 10 bước tốn 160 token, chờ 3,2 giây. Nháp 40 bước tốn 610 token, chờ 12,2 giây.

Vì thế câu cần hỏi là câu nào đáng nháp. [KC1](lesson:kc-effort-budgets) đã giải nó với ba mức nỗ lực: tiêu thêm vào chỗ mỗi đơn vị mua được nhiều chất lượng nhất. Ở đây thêm một chi tiết mà KC1 chưa có, là câu dễ có thể mất điểm khi được "nghĩ thêm". Trong đề sáu câu của lab, cho mọi câu cùng nháp được trung bình $4{,}661$ câu đúng với 1.320 token. Để hai câu dễ trả lời thẳng thì được $4{,}746$ câu với 1.200 token.

## RS1.8 | Trước khi bật CoT cho mọi câu

Hãy làm một phép đo nhỏ trên chính câu hỏi của bạn:

- Chạy cùng bộ câu hỏi ở hai chế độ, thẳng và nháp, rồi **tách theo loại câu**. Trung bình tăng 4 điểm vẫn có thể giấu một nhóm đang giảm.
- Ghi số token và số câu bị cắt giữa chừng. Lời giải bị cắt là câu sai do ngân sách.
- Vẽ tỉ lệ đúng theo số bước. Nếu nó rơi gần như $p^n$, hãy đầu tư vào khâu soát.

Các reasoning model được huấn luyện để tự nháp, tự soát, và nhiều mô hình tự chọn độ dài. Ngưỡng $\ln q/\ln p$ của chúng khác, nhưng vẫn có ngưỡng. Còn một điều ta vẫn tin mà chưa kiểm: đáp án có thật sự đi ra từ lời giải ấy không? [RS2](lesson:rs-faithfulness) dựng ba phép thử để trả lời.

[[40 code]]
% code (giữ nguyên, rút gọn):
% """RS1 · Chain-of-thought: tờ nháp, lỗi cộng dồn và cái giá của token nghĩ.
% 
% Mọi con số ở đây là của một mô hình đồ chơi tự đặt, không phải kết quả đo trên LLM thật.
% Chỉ dùng thư viện chuẩn. Chạy: python rs_cot.py
% """
% import itertools
% import math
% import random
% 
% random.seed(7)
% 
% 
% def vn(x, d=3):
%     return f"{x:.{d}f}".replace(".", ",")
% 
% 
% def scratchpad(a, b):
%     """Cộng từ hàng đơn vị lên, mỗi cột ghi lại chữ số và số nhớ."""
%     rows, carry = [], 0
%     for i, (x, y) in enumerate(zip(reversed(str(a)), reversed(str(b))), 1):
%         s = int(x) + int(y) + carry
%         rows.append((i, int(x), int(y), carry, s % 10, s // 10))
%         carry = s // 10
%     return rows, carry
% 
% 
% print("1) Chữ số đầu tiên phụ thuộc chữ số cuối cùng")
% for a, b in [(4999, 5001), (4999, 5000)]:
%     print(f"   {a} + {b} = {a + b}  -> chữ số đầu: {str(a + b)[0]}, số chữ số: {len(str(a + b))}")
% rows, carry = scratchpad(4999, 5001)
% print("   Tờ nháp của 4999 + 5001 (cột | hai chữ số | nhớ vào | viết | nhớ ra):")
% for i, x, y, cin, d, cout in rows:
%     print(f"   cột {i}: {x} + {y} + {cin} -> viết {d}, nhớ {cout}")
% print(f"   hết cột, còn nhớ {carry} -> đáp án {carry}{''.join(str(r[4]) for r in reversed(rows))}")
% 
% print("\n2) Mô hình đồ chơi: mỗi lần chạy làm được nhiều nhất D bước nối tiếp")
% D, n = 4, 10
% print(f"   D = {D}, bài cần n = {n} bước")
% print(f"   trả lời thẳng: 1 lần chạy, xong {min(D, n)}/{n} bước, còn thiếu {n - min(D, n)}")
% runs = math.ceil(n / D)
% print(f"   viết nháp: cần {runs} lần chạy ({runs - 1} token nháp + 1 token đáp án): " + " + ".join(str(min(D, n - D * i)) for i in range(runs)) + f" = {n}")
% 
% print("\n3) Lỗi cộng dồn: mỗi bước đúng với xác suất p, sai một bước là hỏng")
% p = 0.98
% for n in (10, 40):
.title Tờ nháp, lỗi cộng dồn và hóa đơn token
.prompt Lab tính lại các con số đồ chơi của bài: tờ nháp của $4999+5001$, $p^n$ với 10 và 40 bước, soát, bỏ phiếu năm lần, rồi cách chia token cho đề sáu câu. Trước khi chạy, hãy đoán ở mục 7: có 600 token thì nên cho câu nào nháp?
.explain Ở mục 3, so $p^n$ với 20.000 chuỗi mô phỏng để thấy công thức đúng. Ở mục 7, để ý hai câu dễ: cột "nghĩ" thấp hơn cột "thẳng". Rồi đổi `c = 0.8` thành số nhỏ hơn và xem bao giờ soát hết đáng tiền. Mọi xác suất ở đây do ta tự đặt.
[[/]]

[[41 conceptlab]]
% model=bestofn id=clab-rs-cot
.lens Một lời giải 40 bước đúng khoảng 45%. Đặt mọi prompt đều giải được, xác suất đúng $0{,}45$ và năm lần thử, rồi so với con số $0{,}737$ của bỏ phiếu trong bài. Khoảng cách ấy là cái giá của việc phải tự chọn ra lời giải đúng.
[[/]]

[[42 summary]]
.items
- Một lần chạy chỉ làm được số bước nối tiếp có hạn. Ghi kết quả trung gian thành token thì lần chạy sau làm tiếp được từ đó.
- Nếu sai một bước là hỏng cả bài, lời giải $n$ bước đúng với xác suất $p^n$. Với $p=0{,}98$, 10 bước còn $0{,}817$ và 40 bước còn $0{,}446$.
- Soát từng bước nâng xác suất của mỗi bước, nên rất có ích ở lời giải dài, miễn là soát không phá bước đang đúng.
- Câu mà mô hình trả lời thẳng đã tốt có thể mất điểm khi bị bắt nháp. Lợi ích lớn thấy rõ nhất ở toán và lô-gic.
- Token nháp tốn tiền và thời gian chờ. Hãy đo theo từng loại câu trước khi bật cho tất cả.
[[/]]

[[43 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[44 quiz]]
.qs
Q: Mỗi bước đúng 99% khi các bước trước đã đúng. Lời giải có 70 bước, sai một bước là hỏng. Khả năng cả bài đúng gần bằng bao nhiêu?
A) 99%
B) 70%
*C) 49%
D) 30%
>A) Đó là khả năng đúng của một bước. Cả bài đúng thì bước nào cũng phải đúng, nên phải nhân 70 thừa số.
>B) 70 là số bước của lời giải, tình cờ trông giống một tỉ lệ. Khả năng đúng phải tính từ 0,99 nhân với chính nó.
>D) Bạn đã trừ thẳng 1% cho mỗi bước. Mỗi bước chỉ làm hỏng 1% của phần còn đúng, và phần ấy nhỏ dần.
E: Nhân 70 thừa số: $0{,}99^{70}\approx0{,}495$. Trừ thẳng 1% cho mỗi bước, như ở ‹D›, là trừ quá tay khi số bước lớn.
S: RS1.4

Q: Trong mô hình đồ chơi, mỗi lần chạy làm được nhiều nhất 4 bước nối tiếp. Bài cần 14 bước. Phải chạy ít nhất mấy lần, kể cả lần viết đáp án?
A) 3 lần
*B) 4 lần
C) 10 lần
D) 14 lần
>A) Bạn đã làm tròn xuống. Ba lần chạy chỉ xong 12 bước, còn thiếu 2 bước nữa mới tới đáp án.
>C) Bạn lấy 14 trừ 4. Đó là số bước còn lại sau lần chạy đầu, mà mỗi lần chạy sau vẫn làm được 4 bước.
>D) Như vậy là mỗi lần chạy chỉ làm một bước. Đề cho mỗi lần làm được tới 4 bước nối tiếp.
E: 14 chia 4 được $3{,}5$, làm tròn lên thành 4. Lần cuối chỉ dùng 2 trong 4 bước, nhưng vẫn phải chạy.
S: RS1.2

Q: Một loại câu được trả lời thẳng đúng 90%. Nếu nháp thì cần 8 bước, mỗi bước đúng 98%. Theo mô hình của bài, nên chọn gì?
*A) Trả lời thẳng, vì nháp chỉ đúng khoảng 85%
B) Nháp, vì mỗi bước đúng 98%, cao hơn hẳn mức 90%
C) Nháp, vì có thêm token là có thêm lượt tính
D) Cách nào cũng được, vì trọng số không thay đổi
>B) Bạn đang so một bước với cả bài. Phải nhân đủ 8 bước rồi mới đem so với 90%.
>C) Thêm lượt tính giúp khi trả lời thẳng còn yếu. Ở đây trả lời thẳng đã 90%, và mỗi bước thêm vào là thêm một chỗ sai.
>D) Trọng số đứng yên, nhưng đường tính thì khác. Một cách đúng 90%, cách kia khoảng 85%.
E: $0{,}98^8\approx0{,}851$, thấp hơn $0{,}90$. Ngưỡng ở đây là khoảng 5 bước, mà bài lại cần 8.
S: RS1.6

Q: Người ta thay lời giải bằng một chuỗi dấu chấm dài tương đương, và độ chính xác không tăng so với trả lời thẳng. Điều đó gợi ý gì về mô hình được thử?
A) Mô hình ấy không cần lời giải ở bất kỳ loại câu nào
B) Lời giải thật cũng chỉ giúp được nhờ may mắn
C) Chuỗi dấu chấm phải dài hơn nữa mới có tác dụng
*D) Thêm lượt chạy là chưa đủ, cần có kết quả ghi lại
>A) Phép thử này chỉ thay lời giải bằng dấu chấm. Lời giải thật vẫn có thể giúp, và ở bộ toán trong bài thì nó giúp nhiều.
>B) Phép thử không nói gì về lời giải thật. Nó chỉ cho thấy dấu chấm không thay được lời giải.
>C) Chuỗi đã dài ngang lời giải thật, tức số lượt chạy đã bằng nhau. Thứ còn thiếu là nội dung, không phải độ dài.
E: Dấu chấm cũng tạo thêm lượt chạy, nhưng không chở kết quả trung gian nào. Phần lợi của lời giải vì thế không đến từ riêng số lượt chạy.
S: RS1.3

Q: Mỗi bước đúng 95%. Khâu soát bắt và sửa được 60% số lỗi, không phá bước đúng. Sau khi soát, mỗi bước đúng bao nhiêu?
A) 57%
*B) 98%
C) 97%
D) 80%
>A) Bạn đã nhân 95% với 60%. Khâu soát tác động lên phần lỗi 5%, còn phần đúng 95% vẫn giữ nguyên.
>C) Bạn đã cộng thêm 40% của phần lỗi. Con số 40% là phần soát bỏ sót, phần sửa được là 60%.
>D) Bạn đã lấy một con số nằm giữa 95% và 60%. Soát không phá bước đúng, nên kết quả không thể thấp hơn 95%.
E: Phần lỗi là 5%, sửa được 60% của nó tức 3%, nên còn 95% + 3% = 98%. Nhìn theo phía lỗi thì từ 5% còn 2%.
S: RS1.5

Q: Bật CoT cho cả bộ đề, điểm trung bình tăng 4 điểm phần trăm và số token tăng 12 lần. Trước khi áp dụng cho mọi câu, việc nào nên làm đầu tiên?
*A) Tách điểm và token theo từng loại câu
B) Tăng số token tối đa để điểm lên tiếp
C) Thêm nhiều ví dụ mẫu hơn vào prompt
D) Kết luận mô hình đã suy luận giỏi hơn
>B) Bạn chưa biết token đang tiêu ở đâu mà đã tiêu thêm. Có thể một nhóm câu đang tốn token để làm kém đi.
>C) Ví dụ mẫu có thể giúp, nhưng nó đổi thêm một thứ trước khi bạn hiểu mức tăng 4 điểm này đến từ đâu.
>D) Trọng số không đổi, và mức tăng có thể đến từ riêng một nhóm câu. Kết luận như vậy là đi trước bằng chứng.
E: Trung bình tăng có thể đến từ riêng nhóm toán, trong khi nhóm câu dễ đứng yên hoặc giảm. Tách ra mới biết chỗ nào đáng trả tiền.
S: RS1.8
[[/]]
