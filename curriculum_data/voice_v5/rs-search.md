@lesson rs-search | RS3 | Tìm Kiếm Lúc Chạy: Thử Nhiều Nhánh, Có Bộ Chấm Dẫn Đường
@sig meaning.h3.p.p.anim.h3.ul.p.p.h3.p.p.ul.h3.p.p.formula.p.ul.p.p.h3.p.p.anim.h3.p.p.p.p.h3.p.p.h3.p.p.code.conceptlab.summary.reflist.quiz
@title
Tìm kiếm lúc chạy: thử nhiều nhánh, có bộ chấm dẫn đường
@short
Tìm kiếm có bộ chấm dẫn đường
@lede
Một bộ chấm nhận 90% câu đúng và chỉ nhận nhầm 5% câu sai. Cho mô hình thử một triệu lần, câu bạn nộp vẫn sai một phần ba số lần. Con số ấy từ đâu ra, và phải sửa ở đâu?
@studio
- Giải thích cho một bạn vì sao thử 64 lần làm bạn nộp sai nhiều hơn thử một lần, dù cũng nộp đúng nhiều hơn.
- Mô hình đúng 20%, bộ chấm nhận 80% câu đúng và 10% câu sai. Tự tính trần, rồi tìm tỉ lệ nhận nhầm cần có để trần đạt 90%.
- Chọn một việc bạn hay nhờ mô hình làm. Ai có thể chấm nó, chấm được từ lúc nào, và một câu lách sẽ trông ra sao? Viết quy tắc bỏ trống cho hệ thống ấy.
@body

[[0 meaning]]
.why Thử nhiều lần là cách rẻ nhất để một mô hình có sẵn giải được bài khó hơn. Nhưng thử xong vẫn phải chọn, và người chọn có thể nhầm. Bài này cho bạn tính trước cuộc tìm kiếm sẽ dừng ở mức nào, để biết nên bỏ tiền vào lượt thử hay vào bộ chấm.
.learn
- Phân biệt best-of-$N$, tìm theo chùm trên bước nghĩ và tìm trên cây.
- Tính trần độ chính xác từ tỉ lệ đúng của mô hình và hai tỉ lệ lỗi của bộ chấm.
- Chọn giữa thử rộng, nghĩ sâu và đổi sang mô hình lớn cho một ngân sách cho trước.
.pre N6 về chain-of-thought và test-time compute, SD6 về cách chọn giữa nhiều câu trả lời, PB1 về Bayes. W3 giúp hiểu phần tìm trên cây.
.next RS4 lấy kết quả tìm kiếm làm bài học cho vòng sau, và dùng lại đúng công thức trần của bài này.
[[/]]

## RS3.1 | Mười sáu lần thử, một chỗ nộp

Bạn thi lập trình cùng một mô hình ngôn ngữ. Gặp một bài khó, nó viết đúng 10% số lần. Máy rảnh cả đêm, nên bạn cho nó viết 16 lời giải. Khả năng có ít nhất một lời giải đúng trong đống ấy là $1-0{,}9^{16}\approx0{,}815$, nghe rất yên tâm.

Nhưng ban tổ chức chỉ nhận một bài. Bạn phải chỉ tay vào một trong 16 lời giải, và nếu không có cách nào phân biệt chúng thì bạn lại quay về 10%. [SD6](lesson:sd-decisions) đã tách hai việc này: một người viết, một người chọn. Hôm nay ta cho hai người ấy làm việc cùng nhau ngay trong lúc viết. Đó là **tìm kiếm lúc chạy**: tiêu thêm tính toán để thử nhiều nhánh, có một bộ chấm dẫn đường, và không sửa trọng số nào.

[[4 anim]]
% scene=rs3ceil id=anim-rs-search-1
.lens Theo đường xanh lá khi số lần thử tăng, và để ý đường hồng lớn lên cùng lúc với nó. Đổi bộ chấm rồi xem trần nằm ở đâu.
[[/]]

## RS3.2 | Ba mức tìm kiếm

- **Sinh $N$ lời giải rồi chọn** (best-of-$N$). Bộ chấm chỉ xem lời giải đã xong.
- **Tìm theo chùm trên các bước nghĩ.** Ở mỗi bước, viết vài cách đi tiếp, chấm, giữ lại vài cách tốt nhất. Đây là beam search ở [SD4](lesson:sd-search), chỉ khác là đơn vị là một ý thay vì một token, và điểm đến từ bộ chấm thay vì từ xác suất của chuỗi.
- **Tìm trên cây kiểu MCTS.** Mỗi nút là một lời giải viết dở. Lượt tới đi vào nhánh nào thì do điểm và số lượt ghé quyết định, đúng vòng chọn, mở rộng, đánh giá, mang ngược lên ở [W3](lesson:wm-muzero). Nhánh tệ được bỏ, nhánh hay được đào sâu, và ta được phép quay lui.

Chấm sớm lợi bao nhiêu? Ta tính trên một mô hình đồ chơi, với các xác suất tự đặt. Bài có bốn bước, mỗi bước đúng với xác suất $0{,}5$, sai một bước là hỏng. Viết trọn một lời giải thì đúng $0{,}5^4=0{,}0625$. Ta có tiền cho 16 bước và tạm cho bộ chấm hoàn hảo. Viết bốn lời giải trọn rồi chọn: $1-(15/16)^4\approx0{,}228$. Còn nếu ở mỗi bước ta thử bốn cách rồi giữ một cách đúng, mỗi bước qua được với xác suất $1-0{,}5^4=0{,}9375$, và cả bài được $0{,}9375^4\approx0{,}772$.

Cùng 16 bước mà từ $0{,}228$ lên $0{,}772$, vì ta không phí công viết tiếp trên một bước đã hỏng. [Tree of Thoughts](https://arxiv.org/abs/2305.10601) làm việc này với trò chơi 24: ba bước, mỗi bước giữ năm ứng viên. Bài báo cho biết GPT-4 viết một mạch chỉ giải được 4%, còn tìm theo cây được 74%. Bảng ấy có thêm hai dòng đáng đọc hơn: viết một mạch 100 lần rồi bỏ phiếu được 9%, còn nếu có người biết đáp án nhặt hộ câu tốt nhất trong 100 câu thì được 49%. Phần chênh giữa 9 và 49 là lời giải đúng đã có trong đống mà không ai nhận ra.

## RS3.3 | Không có gì để chấm thì không có tìm kiếm

Con số $0{,}772$ đứng trên một người chấm hoàn hảo ở **từng bước**. Đổi sang người chấm nhận 90% bước đúng và nhận nhầm 30% bước sai, cả bài còn $0{,}290$. Người chấm kém hơn nữa, nhận 70% bước đúng và 50% bước sai, thì chỉ còn $0{,}112$, thua cả cách chờ viết xong mới chấm. Vậy chấm sớm chỉ lợi khi chấm sớm được cho đúng.

Bộ chấm có thể đến từ ba chỗ:

- **Verifier**: so đáp số, chạy bộ test, trình kiểm tra chứng minh. Đáng tin nhất, nhưng chỉ có ở vài lĩnh vực, và [VR2](lesson:vr-verifiers) đã kể nó vẫn sai ở đâu.
- **Mô hình chấm từng bước**: PRM trả lời "bước này có hợp lệ không", value model trả lời "từ đây có đi tới đích không". [RM6](lesson:rm-process) cho thấy hai câu ấy có thể ngược nhau. Để dẫn đường, bạn cần câu thứ hai nhiều hơn.
- **Chính mô hình**: tự chấm, như Tree of Thoughts, hoặc bỏ phiếu theo đáp án, tức [self-consistency](https://arxiv.org/abs/2203.11171). Rẻ và dùng được ở mọi nơi, nhưng người chấm mắc đúng những hiểu lầm của người viết.

## RS3.4 | Trần do bộ chấm đặt ra

Giờ quay lại mô hình đúng 10%, và một bộ chấm nghe khá tốt: nhận 90% câu đúng, nhận nhầm 5% câu sai. Đếm trên 1000 lời giải, như cách đếm nhãn hiếm ở [PB1](lesson:pb-events). Có 100 câu đúng, 90 câu được nhận. Có 900 câu sai, 45 câu lọt. Trong 135 câu được nhận, 90 câu đúng, tức **hai phần ba**.

Gọi $s$ là tỉ lệ mô hình viết đúng, $r$ là tỉ lệ nhận câu đúng, $f$ là tỉ lệ nhận nhầm câu sai:

[[16 formula]]
% công thức (giữ nguyên): P(\text{đúng}\mid\text{được nhận})=\frac{s\,r}{s\,r+(1-s)\,f}
.cap Tử số là câu đúng được nhận. Mẫu số là mọi câu được nhận, gồm cả câu sai lọt lưới.
[[/]]

Trong công thức không có $N$. Nhiều người nghĩ thử thêm thì câu nộp ra đáng tin hơn. Nghĩ vậy rất tự nhiên, vì khả năng *có* câu đúng quả thật tiến tới 1. Nhưng câu sai lọt lưới cũng nhiều lên theo cùng tỉ lệ. Ta nộp ngẫu nhiên một câu được nhận, không có câu nào thì bỏ trống:

- $N=1$: nộp đúng $0{,}090$, nộp sai $0{,}045$, bỏ trống $0{,}865$.
- $N=16$: nộp đúng $0{,}601$, nộp sai $0{,}301$.
- $N=64$: nộp đúng $0{,}667$, nộp sai $0{,}333$.

:::slow Vì sao thử thêm không làm câu nộp đáng tin hơn?
Tưởng tượng mỗi câu được nhận là một viên bi bỏ vào túi: câu đúng màu xanh, câu sai màu đỏ. Bộ chấm cứ cho vào trung bình 2 viên xanh thì lọt 1 viên đỏ. Túi có 3 viên hay 300 viên, thò tay bốc một viên vẫn trúng đỏ một phần ba số lần. Thử thêm chỉ giúp một việc: túi bớt khi rỗng. Muốn bốc trúng xanh nhiều hơn thì phải giữ viên đỏ ở ngoài.
:::

Thử nhiều chỉ lấp những chỗ bỏ trống. Xác suất nộp một câu sai tăng từ $0{,}045$ lên $0{,}333$, và nộp đúng dừng ở hai phần ba. Muốn nâng trần thì phải siết $f$: hạ từ 5% xuống $0{,}5\%$ cho trần $0{,}952$, còn bắt trọn 100% câu đúng mà giữ $f=5\%$ chỉ cho $0{,}690$. Đây cũng là điều [FN1](lesson:fn-binary-group) đã thấy ở phần thưởng của RL: khi câu đúng hiếm, chống nhận nhầm quan trọng hơn chống bỏ sót.

[AlphaCode](https://arxiv.org/abs/2203.07814) sống bằng đúng cơ chế này. Nó sinh rất nhiều chương trình, chạy các test ví dụ trong đề và loại khoảng 99%, rồi gom những chương trình cho cùng đầu ra thành cụm, mỗi cụm nộp một bài. Để biết test đáng tin tới đâu, nhóm tác giả lấy 50 đề mà mô hình của họ qua hết test, rồi đọc tay một lời giải cho mỗi đề. Ở bộ đề APPS, 60% số lời giải ấy hóa ra vẫn sai. Với bộ CodeContests, trung bình hơn 200 test mỗi đề, con số còn 4%. Mẫu chỉ có 50 đề nên hai con số này là ước lượng thô, dù khoảng cách giữa chúng rất rõ.

## RS3.5 | Khi câu điểm cao nhất là câu lách

Trần còn là trường hợp dễ chịu. Giả sử bộ chấm cho điểm thay vì gật hay lắc, và 1% lời giải là loại sai nhưng luôn được điểm cao nhất, chẳng hạn nó tìm ra cách làm test tự báo thành công. Ta nộp câu điểm cao nhất.

Với $N=4$, nộp đúng $0{,}284$. Với $N=19$, lên đỉnh $0{,}518$. Với $N=64$, tụt còn $0{,}352$. Với $N=256$, chỉ còn $0{,}051$, vì gần như chắc chắn trong đống có một câu lách. Càng tìm kỹ, bạn càng tìm ra lỗ hổng của người chấm. Đó là đường cong tối ưu quá đà ở [RM4](lesson:rm-overoptimization), lần này không cần huấn luyện gì cả. Trong nghiên cứu của [Snell và cộng sự](https://arxiv.org/abs/2408.03314), tìm theo chùm trên các câu dễ cũng kém đi khi ngân sách lớn dần, và họ xem đó là dấu hiệu bộ chấm từng bước đang bị khai thác.

[[24 anim]]
% scene=rs3steps id=anim-rs-search-2
.lens Quay lại 16 bước ở RS3.2. Đếm số chấm xám: đó là những bước được viết trên một lời giải đã hỏng, vì chưa ai chấm.
[[/]]

:::far Cùng một chuyện với lời nguyền người thắng
Chọn điểm cao nhất trong $N$ câu cũng giống chọn checkpoint đẹp nhất trong $N$ checkpoint ở [SY2](lesson:sy-selection-validity). Điểm của người thắng gồm phần giỏi thật và phần may mắn do phép đo, và $N$ càng lớn thì phần may mắn càng được ưu ái. Câu lách là trường hợp cực đoan: toàn bộ điểm của nó đến từ lỗi đo. Cách chữa ở hai nơi cũng giống nhau, là chấm lại người thắng bằng một thước đo không dùng để chọn.
:::

## RS3.6 | Rộng hay sâu?

Bạn có 6400 token. Viết 4 lời giải dài 1600, hay 16 lời giải ngắn 400? [N6](lesson:n-reason) đã đặt câu hỏi này ở mục N6.6, giờ ta tính thử với bộ chấm hoàn hảo.

Câu dễ: mỗi lần dài đúng $0{,}35$, mỗi lần ngắn đúng $0{,}30$, vì 400 token gần như đã đủ. Bốn lần dài cho $0{,}821$, mười sáu lần ngắn cho $0{,}997$. Câu khó: lời giải ngắn bị cắt trước khi kịp xong nên chỉ đúng $0{,}01$, lời giải dài đúng $0{,}20$. Bốn lần dài cho $0{,}590$, mười sáu lần ngắn cho $0{,}149$. Không có cách chia nào thắng ở cả hai câu.

Có bộ chấm rồi thì còn một món lời nữa: dừng ngay khi có câu được nhận. Ở câu dễ, trung bình chỉ cần $3{,}3$ lần ngắn thay vì 16. Phần dư dành cho câu khó, như cách tiêu ngân sách ở [KC1](lesson:kc-effort-budgets).

Đừng biến ví dụ này thành luật. Snell và cộng sự so một chuyện khác, là sửa tuần tự với lấy mẫu song song, và thấy câu dễ hợp với sửa tuần tự, câu khó hơn cần trộn cả hai. Điều chung là cách chia tốt nhất đổi theo độ khó.

## RS3.7 | Nhỏ thử nhiều hay lớn chạy một lần?

Mô hình nhỏ của ta đúng 10%, bộ chấm vẫn là $r=0{,}9$ và $f=0{,}05$. Mô hình lớn giá gấp 10 mỗi lần chạy. Nếu mô hình lớn đúng $0{,}50$, mô hình nhỏ thử 10 lần nộp đúng $0{,}510$: ngang tiền sinh, nhỉnh hơn một chút, chưa tính tiền chấm. Nếu mô hình lớn đúng $0{,}70$, mô hình nhỏ thua mãi mãi, vì trần của nó là $0{,}667$.

Vậy tìm kiếm với mô hình nhỏ thắng khi đủ ba điều kiện: $s$ không quá gần 0, trần cao hơn mô hình lớn, và chấm rẻ hơn viết. Snell và cộng sự báo cáo trên bộ đề MATH rằng, ở cùng lượng tính toán, mô hình nhỏ có thể vượt một mô hình lớn hơn khoảng 14 lần, với điều kiện nó vốn đã giải được một phần các câu ấy. Ở nhóm câu khó nhất thì không cách nào tiến được đáng kể. Khi $s$ bằng 0, bạn cần thứ khác ngoài tìm kiếm; [RS4](lesson:rs-distill-reasoning) và [C1](lesson:rlvr) đi tiếp từ đó.

## RS3.8 | Báo cáo một cuộc tìm kiếm

[Large Language Monkeys](https://arxiv.org/abs/2407.21787) cho một ví dụ gọn: trên SWE-bench Lite, tỉ lệ đề *có* ít nhất một lời giải đúng đi từ 15,9% với một mẫu lên 56% với 250 mẫu. Bài báo cũng thấy rằng khi không có bộ kiểm tra tự động, bỏ phiếu và reward model ngừng cải thiện sau vài trăm mẫu. Khoảng hở giữa "có" và "chọn được" chính là phần việc của bộ chấm.

Khi tự làm, hãy ghi bốn thứ: tỉ lệ có câu đúng, tỉ lệ nộp đúng, tỉ lệ nộp sai, và tổng tiền gồm cả tiền chấm. Rồi vẽ chúng theo $N$. Đường nộp đúng nằm ngang là chạm trần, còn quay đầu là bộ chấm đang bị khai thác. Để lại cho bạn một câu chưa có lời giải gọn: nếu $f$ thay đổi theo từng đề và bạn không biết nó, làm sao quyết định lúc nào nên bỏ trống thay vì thử thêm?

[[36 code]]
.title RS3 · Trần của bộ chấm và cách chia ngân sách
.prompt Trước khi chạy, tính tay bảng thử $N$ lần cho $N=1$ và $N=4$: nộp đúng, nộp sai, bỏ trống. Rồi đoán xem khi thêm $1\%$ câu lách, đỉnh nằm gần $N=5$, $20$ hay $100$. Chạy xong, hạ `fpr` từ `0.05` xuống `0.02` và xem trần lên tới đâu.
.explain Bảy phần in ra đúng các con số trong bài. Hãy so cột nộp đúng ở phần 3 với phần 4: cùng một mô hình, thêm $1\%$ câu lách là đường đi ngang thành đường quay đầu, đỉnh ở $N=19$. Phần 7 giải bài toán 32 đồng của sân chơi: với bộ chấm ít test, cách chia tốt nhất để trống câu khó nhất. Mọi xác suất là số tự đặt và các lần thử được coi là độc lập.
[[/]]

[[37 conceptlab]]
% model=bayes id=clab-rs-search
.lens Coi tỉ lệ nền là khả năng mô hình viết đúng, báo dương là được bộ chấm nhận. Đặt nền 10%, nhận đúng 90%, rồi chỉ kéo tỉ lệ báo nhầm xuống và xem trần của cuộc tìm kiếm lên nhanh ra sao.
[[/]]

[[38 summary]]
.items
- Tìm kiếm cần bộ chấm. Chấm sớm từng bước tiết kiệm nhiều công, nhưng chỉ khi chấm bước đủ đúng.
- Với bộ chấm nhận hay loại, thử thêm chỉ lấp chỗ bỏ trống. Phần đúng trong các câu được nhận không phụ thuộc $N$.
- Muốn nâng trần khi câu đúng hiếm, giảm nhận nhầm có ích hơn giảm bỏ sót.
- Nếu có loại câu lách luôn được điểm cao nhất, tỉ lệ nộp đúng lên tới một đỉnh rồi tụt khi $N$ lớn thêm.
- Chia ngân sách rộng hay sâu tùy độ khó. Mô hình nhỏ chỉ thắng khi trần của nó cao hơn mô hình lớn.
[[/]]

[[39 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[40 quiz]]
.qs
Q: Mô hình đúng 20%. Bộ chấm nhận 90% câu đúng và nhận nhầm 10% câu sai. Trong các câu được nhận, bao nhiêu phần là đúng?
A) 90%, bằng tỉ lệ nhận câu đúng
*B) Khoảng 69%, tức 180 trên 260
C) 20%, bằng tỉ lệ đúng ban đầu
D) 80%, tức 90% trừ đi 10%
>A) 90% trả lời câu hỏi ngược lại: gặp câu đúng thì bộ chấm nhận bao nhiêu. Đề hỏi một câu đã được nhận thì đúng bao nhiêu.
>C) 20% là trước khi có bộ chấm. Bộ chấm loại đi phần lớn câu sai, nên trong nhóm được nhận câu đúng phải dày hơn.
>D) Hai tỉ lệ này tính trên hai nhóm khác nhau, câu đúng và câu sai, nên không trừ thẳng được. Hãy đếm từng nhóm trên 1000 câu.
E: Đếm trên 1000 câu: $200\times0{,}9=180$ câu đúng được nhận, $800\times0{,}1=80$ câu sai lọt. Vậy phần đúng là $180/260\approx69\%$. Con số 90% chỉ nói về bộ chấm, chưa tính tới việc câu sai đông gấp bốn câu đúng.
S: RS3.4

Q: Vẫn mô hình và bộ chấm ấy. Bạn tăng từ 16 lên 200 lần thử, nộp ngẫu nhiên một câu được nhận, không có thì bỏ trống. Điều gì xảy ra với xác suất nộp một câu sai?
A) Giảm dần về 0 vì đã có thừa câu đúng
B) Giảm một nửa rồi đứng yên ở mức đó
C) Lên xuống thất thường quanh khoảng 10%
*D) Tăng nhẹ rồi dừng ở khoảng 31%
>A) Có thừa câu đúng, nhưng câu sai lọt lưới cũng nhiều lên cùng tỉ lệ. Bạn bốc ngẫu nhiên trong đống ấy nên phần sai không loãng đi.
>B) Không có gì làm phần sai giảm. Thêm lần thử chỉ biến những lần bỏ trống thành những lần nộp, và một phần lần nộp là sai.
>C) 10% là tỉ lệ nhận nhầm của một câu sai. Xác suất nộp sai tính trên cả cuộc tìm kiếm, và nó đi theo một đường trơn chứ không nhảy.
E: Thêm lần thử chỉ lấp những chỗ bỏ trống. Phần lấp vào chia theo cùng tỉ lệ 69% đúng và 31% sai, nên cả nộp đúng lẫn nộp sai đều tăng tới mức ấy rồi dừng.
S: RS3.4

Q: Một bài ba bước, mỗi bước đúng với xác suất $0{,}5$. Mỗi bước bạn thử hai cách và có bộ chấm hoàn hảo cho từng bước. Xác suất xong cả bài là bao nhiêu?
*A) Khoảng $0{,}42$
B) Khoảng $0{,}13$
C) Khoảng $0{,}75$
D) Khoảng $0{,}23$
>B) $0{,}5^3=0{,}125$ là khi mỗi bước chỉ viết một cách. Ở đây mỗi bước có hai cơ hội nên dễ qua hơn.
>C) $0{,}75$ là xác suất qua một bước. Bài có ba bước liền nhau, nên còn phải nhân ba lần.
>D) Đó là kết quả khi viết hai lời giải trọn rồi mới chấm: $1-(7/8)^2$. Đề cho chấm ngay sau từng bước.
E: Mỗi bước hỏng khi cả hai cách đều sai, tức $0{,}25$, nên qua được với $0{,}75$. Ba bước cho $0{,}75^3\approx0{,}42$. Cùng sáu bước ấy, chờ viết xong mới chấm chỉ được $0{,}23$.
S: RS3.2

Q: Trên một bộ đề, tỉ lệ nộp đúng tăng tới $N=20$ rồi giảm đều khi $N$ lớn hơn. Nên nghi điều gì trước tiên?
A) Các lần thử sau được viết cẩu thả hơn những lần đầu
B) Các lần thử quá giống nhau nên không thêm được gì
*C) Có loại câu sai được bộ chấm cho điểm cao nhất
D) Bộ chấm bỏ sót quá nhiều câu đúng trong đống
>A) Các lần thử được lấy từ cùng một mô hình với cùng cài đặt, nên lần thứ 100 cũng giỏi như lần đầu.
>B) Nếu các lần thử giống nhau, thêm chúng không đổi được gì và đường cong nằm ngang. Ở đây nó đi xuống.
>D) Bỏ sót câu đúng làm bạn phải thử lâu hơn mới có câu được nhận. Nó làm đường cong lên chậm, chứ không làm nó quay đầu.
E: Đường cong chỉ quay đầu khi thử nhiều hơn lại dễ gặp thứ đánh bại được câu đúng. Đó là câu khai thác lỗ hổng của bộ chấm: hiếm, nhưng với $N$ đủ lớn thì gần như chắc chắn có mặt và đứng đầu bảng điểm.
S: RS3.5

Q: Mô hình nhỏ đúng 10%, với bộ chấm hiện có ($r=0{,}9$, $f=0{,}05$) thì trần là 67%. Mô hình lớn chạy một lần đúng 80%. Muốn mô hình nhỏ thắng, việc nào đáng làm trước?
A) Tăng số lần thử lên gấp mười
*B) Làm bộ chấm bớt nhận nhầm
C) Tăng temperature cho đa dạng
D) Cho mỗi lần thử viết ngắn lại
>A) Trần không chứa số lần thử. Thử thêm bao nhiêu thì tỉ lệ nộp đúng cũng chỉ tiến sát 67%.
>C) Đa dạng hơn giúp gặp câu đúng sớm hơn, nhưng ở đây chỗ kẹt là câu sai lọt qua bộ chấm.
>D) Viết ngắn mua được nhiều lần thử hơn, tức là vẫn đi về cùng cái trần 67%. Lời giải bị cắt còn có thể làm tỉ lệ đúng thấp đi.
E: Trần chỉ phụ thuộc ba con số $s$, $r$, $f$. Hạ tỉ lệ nhận nhầm từ 5% xuống 2% đã đưa trần lên 83%, vượt mô hình lớn. Sau đó thử thêm mới có ích.
S: RS3.7

Q: Bộ chấm bước của bạn nhận 70% bước đúng nhưng cũng nhận 50% bước sai. Bộ chấm cuối bài thì gần như hoàn hảo. Với ngân sách 16 bước như trong bài, nên làm gì?
A) Chấm từng bước, vì phát hiện lỗi sớm thì đỡ phí công
B) Chấm từng bước, nhưng chẻ bài thành nhiều bước nhỏ hơn
C) Bỏ cả hai bộ chấm rồi để mô hình tự bỏ phiếu chọn câu
*D) Viết vài lời giải trọn rồi dùng bộ chấm cuối bài
>A) Đỡ phí công chỉ đúng khi bộ chấm nhận ra bước hỏng. Bộ chấm này để lọt một nửa số bước sai, nên ta vẫn viết tiếp trên chúng.
>B) Thêm bước là thêm số lần bộ chấm hay nhầm phải quyết định, nên lỗi cộng dồn nhiều hơn.
>C) Bạn đang có một bộ chấm cuối bài gần hoàn hảo. Bỏ phiếu chỉ tìm ra đáp án hay gặp nhất, mà mô hình này hiếm khi viết đúng.
E: Trong ví dụ bốn bước, bộ chấm bước như vậy chỉ cho $0{,}112$, thua $0{,}228$ của cách chấm cuối bài. Chấm sớm tiết kiệm công, nhưng một bộ chấm hay nhầm sẽ dẫn ta đi tiếp trên bước hỏng.
S: RS3.3

[[/]]
