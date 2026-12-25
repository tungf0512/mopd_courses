@lesson kd-mopd-one-gpu | KD10 | Multi-Teacher OPD Trên Một GPU: Chạy Thử Và Đọc Cho Đúng
@sig meaning.h3.p.p.anim.h3.p.p.p.h3.p.formula.p.p.h3.p.ul.p.p.anim.h3.p.ul.p.h3.ul.p.code.conceptlab.summary.reflist.quiz
@title
Nhiều teacher trên một GPU: chạy thử và đọc cho đúng
@short
MOPD trên một GPU
@lede
Bạn chia đề đều cho hai teacher, vậy mà một teacher lại nắm 80% tín hiệu học. Bạn so bốn phương pháp huấn luyện, và cả bốn đều thua một chương trình lúc nào cũng trả lời số 4. Bài này kể hai chuyện đó.
@studio
- Một đồng nghiệp bảo: "Mỗi teacher được một nửa số đề, thế là công bằng rồi." Bạn sẽ giải thích cho bạn ấy chỗ chưa ổn thế nào?
- Ba miền có câu trả lời dài trung bình 100, 50 và 25 token. Tự tính xem phải chia đề theo tỉ lệ nào để ba miền góp số token bằng nhau.
- Sắp chạy MOPD lần đầu, bạn sẽ kiểm tra năm điều gì trước khi bấm nút? Xếp chúng theo thứ tự việc rẻ làm trước.
@body

[[0 meaning]]
.why Khi có nhiều teacher, hai lỗi dễ mắc nhất đều không báo lỗi trên màn hình: một teacher lấn át các teacher khác, và một bảng điểm trông có thứ hạng nhưng chẳng nói lên điều gì. Cả hai đều phát hiện được bằng vài phép tính nhỏ.
.learn
- Tính phần token mà mỗi teacher nắm giữ, chỉ từ số đề và độ dài câu trả lời.
- Chọn mốc so sánh trước khi chạy, kể cả một mốc ngớ ngẩn.
- Kiểm tra xem một hệ thống nhiều teacher đã nối dây đúng chưa.
.pre Bài 6 về MOPD, KD1 và KD2 về cách ước lượng KL, F1 về sai số chuẩn của một tỉ lệ đúng.
.next Bài 7 về MiMo, để xem cùng ý tưởng này ở quy mô lớn; CS2 để đọc một bảng điểm kỹ hơn nữa.
[[/]]

## KD10.1 | Một hệ thống nhiều teacher vừa trong một notebook

Nghe tới "nhiều teacher", ta dễ nghĩ ngay tới cả một cụm máy. Thật ra bạn có thể xem toàn bộ cơ chế chạy trên một GPU T4. [Notebook của Liquid AI](https://colab.research.google.com/github/Liquid4All/cookbook/blob/main/finetuning/notebooks/lfm3_mopd_with_trl.ipynb) làm đúng việc đó bằng thư viện TRL: một student nhỏ, hai teacher mỗi người giỏi một việc, và mỗi đề mang một cái nhãn cho biết ai sẽ chấm. Cả lần huấn luyện gồm 80 bước, mỗi bước 4 rollout (rollout là một câu trả lời do student tự sinh ra), tức là 320 câu trả lời. Chừng ấy chạy gọn trong một buổi chiều.

Notebook này rất đáng chạy thử, và kết quả của nó cũng rất dễ đọc nhầm. Ta sẽ đi qua cả hai mặt. Phần mô tả notebook ở đây dựa trên việc đọc mã, chưa phải trên một lần chạy thật.

[[4 anim]]
% scene=tokshare id=anim-kd-mopd-one-gpu-1
.lens Lần đầu, bạn đếm số chấm của mỗi màu. Lần sau, bạn cộng chiều dài các thanh. Hai cách đếm cho hai câu trả lời khác nhau.
[[/]]

## KD10.2 | Ba mảnh ghép bên trong

Vòng lặp vẫn là của OPD ở bài 3: student viết, teacher chấm từng token, student sửa. Trước khi bấm chạy, bạn cần hiểu ba mảnh, vì nối sai mảnh nào thì mã cũng không kêu.

**Bảng teacher.** Bạn đưa cho chương trình một từ điển, đi từ tên teacher tới mô hình tương ứng. Trong dữ liệu có cột `teacher_id`, và cột này quyết định ai chấm đề nào. Cách làm này gọi là định tuyến cứng: mỗi đề có đúng một teacher, không ai trộn ý với ai. [MI3](lesson:mi-conditioning-composition) đã nhắc một điều nên kiểm ở đây: `teacher_id` nằm trong bảng dữ liệu, còn student chỉ thấy prompt, nên prompt phải tự nó cho biết đề thuộc loại nào.

**Chiều của KL.** KL đo khoảng cách giữa hai phân phối, nhưng đo từ bên này sang bên kia thì khác đo ngược lại. Tham số `beta` chọn chiều đo. Trong quy ước của notebook, $\beta=1$ là reverse KL còn $\beta=0$ là forward KL. Thư viện khác có thể đặt ngược lại, nên đừng tin vào tên tham số. Hãy lấy hai phân phối nhỏ, tính tay cả hai chiều rồi so với kết quả của thư viện. Với cặp student và teacher thứ nhất trong lab cuối bài, reverse KL là $0{,}706$ và forward KL là $0{,}465$, đủ xa nhau để không nhầm được.

**LoRA.** Notebook không huấn luyện cả mô hình mà chỉ huấn luyện một adapter, tức một phần thêm vào khá nhỏ, có hạng 32 và learning rate $1{,}5\times10^{-5}$. Teacher và student dùng chung một bộ token. Điều này bắt buộc, vì hai bên cắt chữ khác nhau thì xác suất từng token không so được.

## KD10.3 | Chia đề đều mà tín hiệu vẫn lệch

Giờ tới chuyện 80% ở đầu bài. Giả sử teacher thứ nhất dạy trả lời theo tài liệu, mỗi câu dài khoảng 60 token. Teacher thứ hai dạy gọi công cụ, mỗi câu chỉ khoảng 15 token. Bạn chia đề 50/50. Nhưng loss thì lấy trung bình trên **token**, mỗi token một phiếu, nên câu dài có nhiều phiếu hơn. Gọi $n_d$ là phần đề của miền $d$, $\bar\ell_d$ là độ dài trung bình của câu trả lời trong miền đó. Phần token mà mỗi miền nắm là:

[[11 formula]]
% công thức (giữ nguyên): \text{share}_d=\frac{n_d\,\bar\ell_d}{\sum_j n_j\,\bar\ell_j}=\frac{0{,}5\times60}{0{,}5\times60+0{,}5\times15}=0{,}8
.cap Lấy số đề nhân độ dài của miền mình, rồi chia cho tổng của mọi miền.
[[/]]

Tử số là 30, mẫu số là $30+7{,}5$, nên teacher thứ nhất nắm 80% trọng số trong gradient. Để biết lệch như vậy có hại thật không, lab dựng một student rất nhỏ, có một phần tham số dùng chung cho cả hai miền, rồi huấn luyện nó bằng gradient chính xác. Sau 40 bước với đề chia đều, KL tới teacher thứ nhất chỉ còn $0{,}051$, trong khi KL tới teacher thứ hai vẫn là $1{,}119$. Student học gần xong một thầy và gần như chưa nghe thầy kia.

Muốn số token cân nhau thì phải bù cho độ dài: câu bên này dài gấp 4, vậy bên kia cần số đề gấp 4, tức chia đề 20/80. Kiểm lại, $0{,}2\times60=12$ và $0{,}8\times15=12$. Với cách chia ấy, hai con số KL trở thành $0{,}107$ và $0{,}108$.

Notebook có theo dõi đúng đại lượng này cho từng teacher, dưới tên `token_frac`. Vì vậy khi thấy một miền mãi không tiến bộ, bạn nên nhìn `token_frac` trước khi nghĩ tới chuyện đổi thuật toán. Nếu nó lệch, có ba cách sửa: đổi tỉ lệ đề, chuẩn hóa loss theo từng câu, hoặc đặt trọng số riêng cho mỗi miền. Mỗi cách hiểu "công bằng" theo một đơn vị khác: theo token, theo câu, hay theo mức quan trọng mà bạn tự đặt ra.

:::far Cái bẫy này bạn đã gặp ở đâu?
Ở [MT2](lesson:mt-data-mixtures), tung đồng xu công bằng để bốc tài liệu mà nguồn dài vẫn chiếm khoảng 91% số token. Ở [SF3](lesson:sft-packing), chia loss cho số token hay cho số ví dụ ra hai con số khác nhau từ cùng một dữ liệu. Cả ba chỗ hỏi cùng một câu: ta đang đếm phiếu theo đơn vị nào? Riêng MOPD thì hậu quả khó thấy hơn, vì phiếu lệch nghĩa là một *teacher* bị bỏ quên, trong khi loss trung bình vẫn giảm đều.
:::

## KD10.4 | Thua một chương trình không đọc đề

Có tín hiệu cân bằng rồi, ta sang việc đọc kết quả. Yug đã [thử bốn phương pháp](https://x.com/syuggupta/status/2131629657304748336) trên mô hình SmolLM2-135M: OPD, tự chưng cất có đáp án, tự chưng cất có phản hồi (SDPO), và MOPD. Mô hình được huấn luyện trên GSM8K rồi kiểm tra trên 1.000 đề toán của SVAMP. Ở chế độ trả lời thẳng, không viết lời giải, điểm như sau:

- Chưa huấn luyện: 1,00%. OPD: 1,07%. MOPD: 1,10%. SDPO: 2,53%.
- **Luôn trả lời số 4**: 3,90%.

Giống cột tiếng Thái ở KD9, dòng cuối đổi hẳn câu chuyện. Che nó đi, bạn thấy một bảng xếp hạng đàng hoàng với SDPO đứng đầu. Mở ra thì trong hai lượt chạy chính, không phương pháp nào vượt được một chương trình chẳng thèm đọc đề. Chính tác giả đã tự đưa mốc này vào bảng, và đó là dòng đáng giá nhất. Lab còn tính thêm khoảng tin cậy: con số 1,07% có biên $\pm0{,}64$ điểm, nên việc MOPD hơn OPD 0,03 điểm không mang ý nghĩa gì.

:::slow Biên $\pm0{,}64$ lấy ở đâu ra?
Từ công thức ở F1: tỉ lệ đúng $p$ đo trên $n$ đề có sai số chuẩn $\sqrt{p(1-p)/n}$. Với $p=0{,}0107$ và $n=1000$, trong căn là khoảng $0{,}0000106$, căn ra $0{,}00325$, tức $0{,}325$ điểm phần trăm. Nhân $1{,}96$ để được khoảng 95%, ta có $0{,}64$. Nói bằng số câu cho dễ thấy: 1,07% là chừng 11 câu đúng trong 1.000, và biên ấy là hơn kém 6 câu. Chênh 0,03 điểm thì chưa được một câu.
:::

Biên ấy mới chỉ tính chuyện đổi bộ đề. Huấn luyện lại cũng cho điểm khác. Trong lượt thử sớm chỉ có một seed, SDPO từng đạt 6,70%. Tới lượt chính với ba seed, nó còn 2,53%. Ai dừng lại ở lượt thử sớm sẽ viết ra một bài hoàn toàn khác. Thời gian huấn luyện cũng rất ngắn: ở lượt trả lời thẳng, MOPD chỉ được cập nhật 2 tới 4 lần mỗi seed.

[[19 anim]]
% scene=mixture id=anim-kd-mopd-one-gpu-2
.lens Vẫn là chuyện câu dài câu ngắn. Đổi tỉ lệ câu toán và tìm mức làm hai thanh token bằng nhau.
[[/]]

## KD10.5 | Vậy thí nghiệm nhỏ có ích gì?

Đọc xong bảng trên, ta dễ chê luôn mọi thí nghiệm nhỏ. Nhưng nếu bài toán vừa sức với mô hình thì chúng nói được khá nhiều. Cũng Yug, trên bài số học mô-đun với một Transformer tí hon, student khởi điểm ở 36,83%. OPD tính KL trên đủ từ vựng đưa nó lên 83,58%, bản tính KL chính xác trên tập đáp án hợp lệ được 83,65%, bản chỉ dùng token lấy mẫu được 51,50%, còn MOPD được 71,35%. Khoảng cách ở đây lớn, và ta rút ra được hai điều:

- Tính KL trên cả phân phối học nhanh hơn hẳn so với chỉ dùng token đã lấy mẫu, dù số bước như nhau. Hai cách có cùng kỳ vọng, nhưng cách lấy mẫu dao động mạnh hơn nhiều. [KD2](lesson:kd-estimators) giải thích vì sao.
- Hai teacher mỗi người giỏi một phép tính chưa chắc dạy tốt hơn một teacher giỏi cả hai phép.

Vẫn bộ mã ấy, đem sang SmolLM2-135M với 534 đề, thì các con số lại chụm trong khoảng 6 tới 11,4%. OPD được 10,17%, MOPD được 11,36%, chênh nhau 1,19 điểm. Sai số chuẩn của hiệu này là 1,90 điểm, lớn hơn cả chính nó. Gặp trường hợp như vậy, bạn đừng xếp hạng. Con số 1,90 được tính như thể hai mô hình làm hai bộ đề riêng; nếu giữ lại kết quả từng đề thì so theo cặp như ở [MC1](lesson:mc-design) thường nhạy hơn.

## KD10.6 | Quy trình cho lần chạy đầu tiên của bạn

Gom hai câu chuyện lại, ta có năm việc nên làm:

- **Đo ba mốc trước khi huấn luyện:** student gốc, từng teacher, và một câu trả lời cố định. Nếu teacher không hơn student rõ rệt trên bộ kiểm tra thì dừng ở đây, vì chưa có gì để dạy.
- **Kiểm tra dây nối.** Cho teacher bằng chính student: KL phải bằng 0 và trọng số không được đổi. Sau đó xáo nhãn teacher ngẫu nhiên: kết quả phải tệ đi. Nếu nó không tệ đi, phần định tuyến của bạn chưa hoạt động.
- **Vẽ KL và `token_frac` riêng cho từng teacher.** Đường trung bình sẽ che mất teacher đang bị bỏ quên.
- **Đánh giá riêng hai miền được dạy, cộng thêm một miền không dạy.** Chỉ 320 rollout cũng đủ làm đổi phong cách trả lời, mà phong cách đổi thì mọi điểm số dựa trên so khớp chính xác đều đổi theo.
- **Chạy ba seed.** Với 80 bước, ba lần chạy nhỏ vẫn rẻ hơn một lần chạy lớn mà bạn không dám tin kết quả.

Chạy xong notebook, bạn chưa biết MOPD có tốt hay không. Cái bạn có là một hệ thống mà mảnh nào cũng đã được thử, trước khi phải trả tiền cho mười nghìn bước. Muốn xem người ta làm gì ở quy mô đó, bạn đọc tiếp bài về [MiMo](lesson:mimo).

[[27 code]]
.title KD10 · Từ độ dài câu tới phần gradient
.prompt Trước khi chạy, bạn hãy tính tay phần token khi chia đề 50/50 và tỉ lệ đề làm token cân nhau. Chạy xong, đổi độ dài của miền công cụ từ 15 thành 30, rồi đoán xem KL còn lại của hai teacher sẽ nhích lại gần nhau hay xa ra.
.explain Các phân phối và độ dài câu là số tự đặt, để bạn thấy rõ cơ chế. Riêng bảng điểm SVAMP và bài số học lấy từ thí nghiệm của Yug, mã chỉ tính thêm sai số cho chúng. Toàn bộ chạy trên CPU trong chớp mắt.
[[/]]

[[28 conceptlab]]
% model=mixture id=clab-kd-mopd-one-gpu
.lens Ở đây câu của hai nguồn chênh nhau tới 10 lần. Tìm tỉ lệ rút làm cho hai nguồn góp số token bằng nhau, rồi so với con số bạn đoán ban đầu.
[[/]]

[[29 summary]]
.items
- Loss lấy trung bình theo token thì miền có câu dài nắm nhiều gradient hơn, dù số đề bằng nhau. Hãy theo dõi phần token của từng teacher.
- Trước khi so các phương pháp với nhau, so chúng với một câu trả lời cố định và với sai số của phép đo.
- Chiều KL và phần định tuyến đều kiểm tra được bằng những phép thử mà bạn đã biết trước kết quả.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Bạn chia đề 50/50 cho hai miền. Câu trả lời của chúng dài trung bình 60 và 15 token. Miền thứ nhất chiếm bao nhiêu phần token?
*A) 80%
B) 75%
C) 50%
D) 20%
>B) $1-15/60$ cho biết câu của miền kia ngắn hơn 75%. Muốn có phần của cả batch, bạn phải chia cho tổng token của hai miền.
>C) Một nửa là phần đề. Mỗi đề của miền thứ nhất mang về 60 token, gấp 4 lần miền kia, nên phần token không còn là một nửa.
>D) Đây là phần của miền thứ hai, $7{,}5/37{,}5$. Miền có câu dài phải nắm phần lớn hơn.
E: Miền thứ nhất góp $0{,}5\times60=30$, miền thứ hai góp $0{,}5\times15=7{,}5$, nên phần của nó là $30/37{,}5=0{,}8$. Ra 50% là đếm theo đề. Ra 75% là lấy $1-15/60$, tức so với miền kia thay vì so với tổng.
S: KD10.3

Q: Vẫn hai miền ấy, câu dài 60 và 15 token. Chia đề cho miền thứ nhất và miền thứ hai thế nào để số token cân nhau?
A) 50% và 50%
*B) 20% và 80%
C) 25% và 75%
D) 80% và 20%
>A) Chia đều đề thì token là $30$ so với $7{,}5$. Đó chính là tình trạng lệch mà ta đang muốn sửa.
>C) Bạn đã lấy tỉ lệ đề $1:3$, nhưng câu dài hơn 4 lần chứ không phải 3. Nhân lại thử: $0{,}25\times60=15$, còn $0{,}75\times15=11{,}25$.
>D) Tỉ lệ đúng nhưng đặt ngược chỗ. Miền câu dài mà được 80% số đề thì góp $48$ token, miền kia chỉ góp $3$.
E: Câu dài gấp 4 thì số đề phải theo tỉ lệ $1:4$, tức 20% và 80%: $0{,}2\times60=0{,}8\times15=12$. Chia 25% và 75% là tỉ lệ $1:3$, nên miền câu dài vẫn hơn, $15$ so với $11{,}25$.
S: KD10.3

Q: Trong bốn dòng kết quả, SDPO cao nhất với 2,53%. Một chương trình luôn trả lời số 4 được 3,90%. Kết luận nào hợp lý nhất?
A) SDPO đã bắt đầu biết giải toán, chỉ cần học lâu hơn
B) SDPO là phương pháp tốt nhất để dạy mô hình này
*C) Chưa thấy phương pháp nào dạy được cách giải toán
D) Mốc trả lời số 4 là do may, nên bỏ khỏi bảng
>A) Con số 2,53% còn thấp hơn một chương trình không đọc đề, nên chưa có dấu hiệu nào của việc biết giải. Học lâu hơn có giúp không thì bảng này không nói.
>B) Đứng đầu trong nhóm bốn dòng chưa đủ. Hơn kém nhau dưới một mốc ngớ ngẩn thì chưa phải bằng chứng phương pháp nào dạy tốt.
>D) Mốc này cố định, chạy lại vẫn ra 3,90% trên bộ đề ấy. Bỏ nó đi là bỏ đúng dòng cho thấy bảng xếp hạng chưa có ý nghĩa.
E: Một chương trình không đọc đề còn đạt điểm cao hơn, nên 2,53% chưa cho thấy mô hình hiểu đề. Khi mọi dòng đều thua một mốc ngớ ngẩn, đứng đầu bảng chưa nói lên gì. Mốc này là dòng đáng giữ nhất.
S: KD10.4

Q: Để thử dây nối, bạn tắt weight decay rồi cho teacher là một bản sao y hệt student. Nếu hệ thống nối đúng, bạn thấy gì từ bước đầu tiên?
A) KL dương, rồi giảm dần về $0$
B) KL bằng $0$, trọng số vẫn đổi
C) KL dương, trọng số đứng yên
*D) KL bằng $0$, trọng số đứng yên
>A) KL giảm dần là cảnh khi teacher khác student. Hai bản sao y hệt thì ngay bước đầu đã không còn khoảng cách nào để giảm.
>B) KL bằng 0 cũng là điểm thấp nhất nên gradient bằng 0, mà weight decay đã tắt. Trọng số còn đổi nghĩa là có một nguồn cập nhật khác lọt vào.
>C) Hai phân phối giống hệt nhau không thể cho KL dương. Thấy số dương là hai bên đang nhận đầu vào khác nhau hoặc lệch vị trí token.
E: Hai phân phối giống hệt nhau thì KL bằng $0$ và không có gradient nào để cập nhật. Nếu KL dương ngay từ đầu hoặc trọng số vẫn đổi, có chỗ nối sai, và bạn vừa phát hiện nó gần như miễn phí.
S: KD10.6

Q: Trên 534 đề, OPD được 10,17% và MOPD được 11,36%. Sai số chuẩn của hiệu là 1,90 điểm. Bạn nên viết gì?
A) MOPD hơn OPD, vì hiệu là một số dương
*B) Chưa xếp hạng được, vì hiệu nhỏ hơn sai số chuẩn
C) Hai phương pháp ngang nhau, vì hiệu gần như bằng 0
D) MOPD hơn OPD, miễn là có ghi kèm sai số chuẩn
>A) Hiệu dương 1,19 điểm nhỏ hơn cả sai số chuẩn 1,90. Chạy lại một lần, dấu của nó rất dễ đảo.
>C) Chưa thấy khác không đồng nghĩa với ngang nhau. Với sai số 1,90 điểm, một chênh lệch thật vài điểm vẫn có thể đang nấp ở đó.
>D) Ghi sai số chuẩn là việc tốt, nhưng rồi phải đọc nó. Chính con số ấy đang bảo rằng chưa đủ căn cứ để viết chữ "hơn".
E: Hiệu là 1,19 điểm, chưa bằng một lần sai số chuẩn, nên chạy lại rất dễ đổi thứ tự. Nhưng "chưa thấy khác" cũng chưa phải là "ngang nhau": sai số lớn thế này còn che được một chênh lệch thật vài điểm.
S: KD10.5

Q: Trong notebook TRL của bài này, đặt $\beta=1$ nghĩa là dùng loss nào?
A) Forward KL, lấy trung bình theo xác suất của teacher
B) Một nửa forward KL cộng với một nửa reverse KL
*C) Reverse KL, lấy trung bình theo xác suất của student
D) Reverse KL, lấy trung bình theo xác suất của teacher
>A) Bạn đang nhớ quy ước ngược lại. Trong notebook này, forward KL ứng với $\beta=0$.
>B) Nửa nọ nửa kia sẽ ứng với một giá trị nằm giữa, chẳng hạn $\beta=0{,}5$. Giá trị $1$ là một đầu mút, chỉ còn lại một chiều KL.
>D) Tên đúng rồi, còn phần sau bị lẫn. Lấy trung bình theo teacher là forward KL; chiều reverse cân các token theo xác suất của student.
E: Ở notebook này $\beta=1$ là reverse KL, $\beta=0$ là forward KL, và reverse KL lấy trung bình theo student. Thư viện khác có thể đặt ngược. Hãy tính tay cả hai chiều trên một cặp phân phối nhỏ, như cặp cho $0{,}706$ và $0{,}465$ trong lab, rồi so với thư viện.
S: KD10.2
[[/]]
