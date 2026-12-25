@lesson mr1 | MR1 | MR1 · Từ imitation learning đến policy distillation
@sig frameworkmap.meaning.h3.p.anim.conceptlab.h3.p.mathdeep.h3.ul.code.warn.anim.h3.p.mathdeep.h3.ul.code.note.reflist.h3.p.p.p.h3.p.reflist.p.p.p.h3.p.p.h3.p.h3.p.quiz.summary
@title
Bắt chước thầy: từ behavior cloning tới on-policy distillation
@short
Từ bắt chước tới distillation
@lede
Học lái xe bằng cách xem băng ghi hình một tay lái giỏi: bạn sẽ không bao giờ thấy cảnh xe trượt khỏi làn. Vậy khi chính bạn trượt, ai dạy bạn quay lại?
@studio
- Giải thích ba con số dễ bị nhập làm một: xác suất mắc lỗi ở mỗi bước khi trước đó chưa lỗi, tỉ lệ student bất đồng với teacher đo trên trạng thái của teacher, và xác suất cả nhiệm vụ thất bại.
- Từ quy tắc nhân xác suất, tự suy ra khả năng đi hết $T$ bước không lỗi. Rồi thay $\varepsilon$ chung bằng $\varepsilon_1,\ldots,\varepsilon_T$, và thêm trường hợp mô hình có thể tự sửa lỗi.
- Thiết kế một thí nghiệm so behavior cloning với distillation có tương tác. Ghi rõ mỗi bên thấy những trạng thái nào, teacher có đặc quyền gì, teacher sai thì sao, và lỗi nào không cứu vãn được.
@body

[[0 frameworkmap]]
[[/]]

[[1 meaning]]
.why Các phương pháp distillation hay mang tên mới, nhưng nhiều ý trong đó đã có từ lâu. Muốn biết MOPD thêm được gì, và muốn đề xuất ý mới một cách nghiêm túc, bạn cần thấy họ hàng của nó: bắt chước câu trả lời, học nhãn mềm, DAgger, distillation theo chuỗi và giám sát on-policy.
.learn
- Xếp các phương pháp distillation theo ba câu hỏi: ai tạo trạng thái, tín hiệu là gì, và chi tiết tới mức nào.
- Tự dựng ví dụ cho thấy mô hình chỉ học trên đường đi của teacher sẽ lúng túng khi lạc đường.
- Nhận ra khoảng cách giữa "đo được student tốt lên" và "biết vì sao nó tốt lên".
.pre F8 (exposure bias: lúc học và lúc dùng, mô hình đọc hai loại phần đầu khác nhau), F2 (cross-entropy và KL), R1 (trạng thái, hành động, quỹ đạo), bài 3 (OPD).
.next MR2 (tách nơi học khỏi chiều KL), bài 6 (nhiều teacher), MR10 (tự làm một đồ án). Muốn đi sâu vào cách thiết kế teacher, vùng phủ và loss thì đọc tiếp MR12–MR14.
[[/]]

## MR1.1 | Nhiều bài toán khác nhau, một cái tên chung

Người ta gọi rất nhiều thứ là "distillation". Để khỏi lẫn, hãy hỏi mỗi phương pháp ba câu. Prefix (phần chữ đã có trước token đang học) do ai tạo ra? Tín hiệu học là phân phối trên từng token, cả một câu, hay chỉ kết quả cuối? Và teacher cho ta xem logit, hay chỉ trả về văn bản qua API? Với ba câu ấy, bốn họ quen thuộc tách ra khá rõ:

- **Logit KD** truyền phân phối mềm tại từng trạng thái.
- **Sequence-level KD** cho student bắt chước câu teacher đã viết.
- **Interactive imitation** hỏi ý kiến teacher tại những trạng thái mà student gặp phải.
- **On-policy distillation** để student tự sinh rollout, rồi lấy tín hiệu của teacher ngay trên các rollout đó.

Hai họ đầu dạy trên đường đi có sẵn, hai họ sau dạy trên đường đi của student. Vì sao sự khác nhau ấy đáng để người ta nghĩ ra hẳn một họ phương pháp mới?

[[4 anim]]
% scene=rollouterr id=anim-mr1-1
.lens Một bước lệch nhỏ đưa xe vào vùng chưa từng thấy trong băng ghi hình. Từ đó trở đi, để ý các lỗi nối nhau thế nào.
[[/]]

[[5 conceptlab]]
% model=information id=mr1-lab-1
.lens Giữ phân phối đích $p$ cố định và kéo $q$ của mô hình. Phần loss nào mất đi khi $q$ khớp $p$, và phần nào vẫn còn dù mô hình đã hoàn hảo?
[[/]]

## MR1.2 | Vì sao chỉ xem thầy làm lại dễ lạc?

Cách bắt chước đơn giản nhất là behavior cloning (BC): thu các đường đi của teacher rồi dạy student làm giống ở từng bước. Khi tự chạy, student sớm muộn cũng lệch một chút. Lệch rồi thì nó đứng ở một prefix mà dữ liệu chưa từng có, và ở đó nó đoán kém hơn, nên lại lệch tiếp. Bài báo DAgger phân tích chính hiện tượng lỗi dồn lại theo độ dài chuỗi này, với những giả định cụ thể. Đừng áp nguyên chặn sai số ấy cho mọi lỗi của LLM, nhưng cơ chế thì rất đáng nhớ.

Bạn đã làm BC từ lâu mà có thể không gọi tên nó. SFT trên những câu do teacher viết chính là BC: mỗi prefix là một trạng thái, mỗi token là một hành động, và loss là cross-entropy ở SF1. Viết ra công thức, ta thấy ngay chỗ yếu nằm ở đâu:

[[8 mathdeep]]
% công thức (giữ nguyên): \mathcal L_{\mathrm{BC}}(\theta)=\mathbb E_{h\sim d_T}\big[-\mathbb E_{a\sim\pi_T(\cdot\mid h)}\log\pi_\theta(a\mid h)\big]
.name Học có giám sát trên những trạng thái mà teacher đi qua
.read
- d_T :: Phân phối các prefix do teacher tạo ra. Đây là chỗ cần để ý nhất.
- \pi_T :: Policy của teacher.
- \pi_\theta :: Policy của student, thứ duy nhất đang được học.
.whole Tại mỗi prefix teacher đi qua, lấy hành động teacher sẽ chọn và tăng xác suất student cũng chọn như vậy.
.intuition Kỳ vọng lấy theo $d_T$, nên những prefix mà chỉ student mới rơi vào không hề có mặt trong loss. Mô hình không bị phạt vì những gì nó làm ở đó, và cũng không được dạy.
.origin Ba bài kinh điển sửa ba chỗ khác nhau: Hinton KD làm nhãn mềm hơn, sequence-level KD chuyển sang bắt chước cả chuỗi, còn DAgger xử lý chuyện trạng thái lúc học khác trạng thái lúc dùng.
[[/]]

:::far Một căn bệnh, ba tên gọi
F8 gọi nó là *exposure bias*: lúc học mô hình đọc phần đầu từ dữ liệu, lúc dùng nó đọc phần đầu do chính nó viết. O2.6 kể nó bằng chuyện học lái xe qua băng ghi hình. OD2 đo nó bằng một nhiệm vụ mở thư mục. Cả ba nói cùng một điều: $d_T$ và $d_{\pi_\theta}$ là hai phân phối khác nhau. Thêm dữ liệu từ $d_T$ chỉ giúp bạn hiểu $d_T$ kỹ hơn. Trong hệ thống của bạn, ai đang sinh ra dữ liệu học?
:::

## MR1.3 | Ai đã giải quyết phần nào?

Biết bệnh rồi thì đọc lịch sử dễ hơn, vì mỗi nhóm tác giả sửa một chỗ khác nhau.

- **Hinton và cộng sự (2015)** dùng nhãn mềm. Student học được nhiều hơn từ mỗi ví dụ, nhưng nếu sinh chuỗi thì chuyện lạc sang prefix lạ vẫn còn nguyên.
- **Ross và cộng sự (2011)** với DAgger đi hỏi chuyên gia ngay tại trạng thái mà người học tự đi tới. Họ sửa chuyện lệch trạng thái, một việc khác hẳn với chọn chiều KL.
- **Kim & Rush (2016)** với sequence-level KD cho student học từ câu do teacher viết ra.
- **MiniLLM và GKD** chọn mục tiêu và nguồn trạng thái hợp với việc sinh văn bản của LLM. MOPD bước tiếp bằng bài toán nhiều teacher; bản thân on-policy KD thì đã có từ trước nó.

[[11 code]]
.title Xác suất chưa lạc sau $T$ bước
.prompt Student mắc lỗi với xác suất $\varepsilon=0{,}04$ ở mỗi bước khi còn đi đúng, và một khi đã lạc thì không quay lại. Đoán xem sau 20 bước nó còn đi đúng với xác suất bao nhiêu, rồi chạy để kiểm tra.
.explain Sau 10 bước còn khoảng $0{,}665$, sau 20 bước còn $0{,}442$, sau 50 bước chỉ còn $0{,}130$. Mỗi bước sai có 4% mà cả chuỗi dài lại hiếm khi trọn vẹn. Hãy thêm vào code một xác suất tự sửa lỗi và xem đường này đổi ra sao; giả định "lạc là lạc luôn" khắt khe hơn thực tế nhiều.
[[/]]

:::warn On-policy không tự động thắng
Nhìn các con số vừa rồi, ta dễ tin rằng cứ để student tự sinh là tốt hơn. Muốn nói vậy phải so công bằng: cùng số lần hỏi teacher, cùng ngân sách rollout và cùng số bước optimizer. Distillation theo chuỗi và theo từng token cũng mạnh yếu khác nhau tùy điều kiện, không cái nào thay hẳn được cái kia.
:::

[[13 anim]]
% scene=opdloop id=anim-mr1-2
.lens So vòng này với behavior cloning: mũi tên nào đưa những trạng thái lạc đường của student trở lại dữ liệu học?
[[/]]

## MR1.4 | Nhãn mềm và nhiệt độ: ý tưởng của Hinton

Ai tạo prefix là một chuyện. Tại mỗi prefix, teacher nói được bao nhiêu lại là chuyện khác, và đó là phần của Hinton. Ở bài phân loại ảnh, nhãn cứng chỉ nói "đây là xe con". Teacher biết nhiều hơn thế: ảnh này hơi giống xe tải, và chẳng giống con chó chút nào. Những xác suất nhỏ ấy chứa hiểu biết quý, nhưng teacher tự tin quá thì chúng gần như bằng $0$. Hinton và cộng sự chia logit cho một nhiệt độ $T$ lớn hơn 1 để làm phẳng phân phối, nhờ vậy student nhìn thấy các quan hệ đó. (Trong mục này $T$ là nhiệt độ, không phải số bước như ở MR1.3 và MR1.9.)

Hãy phân biệt mục tiêu *khớp với teacher* này với cross-entropy theo nhãn đúng; hai thứ thường được cộng lại với nhau. Bài báo gốc cũng đã bàn tới các mô hình chuyên gia, nhưng đó chưa phải distillation on-policy nhiều teacher cho LLM như bây giờ.

[[16 mathdeep]]
% công thức (giữ nguyên): \mathcal L_{\mathrm{KD}}=T^2 D_{\mathrm{KL}}\!\left(\operatorname{softmax}(z_T/T)\Vert\operatorname{softmax}(z_S/T)\right)
.name KD với phân phối đã được làm mềm (một dạng tiêu chuẩn)
.read
- T :: Nhiệt độ. Lớn hơn 1 thì phân phối softmax phẳng ra.
- T^2 :: Hệ số hay dùng để gradient không bị nhỏ đi khi tăng nhiệt độ, KD1.4 tính ra vì sao. Khi báo cáo, nhớ nói rõ cách lấy trung bình và các loss cộng thêm.
- z_T,z_S :: Logit của teacher và của student. Nhiệt độ ở đây dùng khi huấn luyện, khác với nhiệt độ lấy mẫu lúc sinh văn bản.
.whole Đưa cả hai phân phối về cùng một độ mềm rồi bắt student khớp với teacher. Có thể cộng thêm loss theo nhãn cứng với một hệ số riêng.
.intuition "Xe con" giống "xe tải" hơn giống "chó". Nhãn cứng không nói điều đó, nhãn mềm thì có.
.origin Hinton, Vinyals và Dean (2015). Đây là mục tiêu theo logit, chưa giải quyết chuyện student lạc sang prefix lạ khi sinh chuỗi.
[[/]]

## MR1.5 | Từ DAgger tới MiniLLM và GKD: đọc cho đúng

Ghép hai chuyện lại, ai tạo prefix và teacher nói bằng gì, ta đọc được bốn cái mốc quan trọng nhất:

- **DAgger (2011)** lặp lại một vòng: người học tự chạy, chuyên gia gắn nhãn cho những trạng thái vừa gặp, dữ liệu dồn thêm vào kho. Đây là thuật toán bắt chước có tương tác, không liên quan gì tới loss reverse KL.
- **Sequence-level KD (2016)** để teacher viết sẵn câu trả lời. Student học từ đó, và vẫn có thể gặp prefix lạ khi đem ra dùng.
- **MiniLLM (arXiv 2023; ICLR 2024)** đưa reverse KL vào việc sinh văn bản của LLM, kèm cách tối ưu kiểu policy gradient trên câu do student viết.
- **GKD (arXiv 2023; ICLR 2024)** dùng câu do student sinh để giảm lệch phân phối, cho phép trộn mẫu của student với mẫu có sẵn và chọn nhiều loại divergence. Vì thế **trạng thái on-policy** và **chiều reverse KL** là hai lựa chọn riêng, MR2 sẽ tách kỹ hơn.

[[19 code]]
.title Tăng nhiệt độ thì phân phối phẳng ra bao nhiêu?
.prompt Teacher có logit $[4;\,2;\,0;\,-1]$. Tính xác suất và entropy ở $T=1$, $2$ và $4$. Trước khi chạy, đoán xem lựa chọn đứng đầu còn bao nhiêu xác suất khi $T=4$.
.explain Lựa chọn đứng đầu giảm từ $0{,}862$ xuống $0{,}631$ rồi $0{,}442$, còn entropy tăng từ $0{,}474$ lên $0{,}993$ rồi $1{,}271$. Thứ tự các lựa chọn không đổi, chỉ có khoảng cách thu hẹp. Ví dụ này chưa cho biết $T$ nào tốt nhất cho LLM; khi so các mức $T$, hãy giữ cách nhân hệ số loss như nhau.
[[/]]

:::note Năm nào mới đúng?
MiniLLM và GKD đều lên arXiv năm 2023 và công bố ở ICLR 2024. Khi trích dẫn, hãy nói rõ bạn đang dùng năm nào. Hai bài ra đời gần nhau, nên cũng đừng suy từ thứ tự trong bảng rằng bài này là bước tiếp theo của bài kia.
:::

[[21 reflist]]
[[/]]

## MR1.6 | Một trợ lý mở nhầm thư mục

Tên và năm thì dễ quên, nên hãy giữ sự khác nhau ấy bằng một việc cụ thể. Trợ lý phải tìm một hóa đơn rồi báo tổng tiền. Teacher luôn mở đúng thư mục ngay từ đầu, nên mọi câu trả lời mẫu đều bắt đầu từ thư mục đúng. Student thì thỉnh thoảng mở nhầm. Nếu chỉ học từ câu mẫu, nó chưa bao giờ được dạy cách nhận ra mình đang ở sai chỗ, cũng chưa từng thấy ai quay lại. Cho nó thêm một nghìn ví dụ cộng tiền trong thư mục đúng cũng không giúp gì. Phần dữ liệu còn thiếu nằm ở những trạng thái do chính student tạo ra.

Với cách có tương tác, ta cho student chạy, giữ lại cả những lần mở nhầm, rồi hỏi chuyên gia tại đúng chỗ đó: "giờ nên làm gì?" Câu trả lời có thể là một đoạn văn sửa lỗi, một phân phối trên token tiếp theo hoặc một thao tác công cụ. Nhớ ghi rõ chuyên gia có nhìn thấy đúng những gì student thấy không. Nếu chuyên gia được xem cả đáp án bí mật, bạn đang ở bài toán có thông tin đặc quyền, và student có thể không bắt chước nổi. Khi đánh giá, hãy để dành những thư mục và kiểu nhầm chưa từng xuất hiện lúc học, để biết student đã học cách phục hồi hay chỉ nhớ đường.

Còn tín hiệu mềm hay cứng thì sao? Logit KD có thể cho biết teacher nghiêng về "quay lại" hơn "tìm tiếp" bao nhiêu; sequence KD chỉ đưa ra một cách làm cụ thể. Đó là khác biệt về *tín hiệu*, chẳng liên quan tới việc *ai* đã tạo ra prefix. Vì vậy thí nghiệm tốt sẽ đổi từng thứ một: giữ nguyên prefix để so nhãn cứng với nhãn mềm, rồi giữ nguyên loss để so prefix của teacher với prefix của student. Đổi cả hai cùng lúc mà kết quả tốt lên thì bạn không biết nhờ cái nào.

## MR1.7 | Xem thêm: bài giảng của Nathan Lambert

Bài giảng dưới đây đặt distillation vào bức tranh rộng hơn là dữ liệu tổng hợp, tức dữ liệu do mô hình viết ra. Hãy thử trả lời câu tự kiểm tra trước, xem xong thì trả lời lại và so hai lần.

[[28 reflist]]
[[/]]

**Câu tự kiểm tra:** khi kết luận "student đã học được điều này từ teacher", bạn cần khai báo những nguồn teacher nào?

**Có một đính chính nên xem kèm.** Log-ratio tại một token do student lấy mẫu là *một mẫu* để ước lượng reverse KL. Nó chưa phải cả kỳ vọng, và cũng chưa hẳn là toàn bộ gradient của OPD. Tác giả nói lại điều này trong [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE).

Muốn thấy phần toán, [KD1](lesson:kd-distributions) suy ra gradient khi có nhiệt độ và cho ví dụ cross-entropy trừ entropy. [KD5](lesson:kd-capacity) thì giải hẳn một bài toán mà student không đủ sức khớp teacher, để bạn khỏi phải đoán hành vi từ tên của divergence.

## MR1.8 | Kho dữ liệu cũ vẫn còn ảnh hưởng tới hôm nay

DAgger dồn dữ liệu qua các vòng thay vì chỉ học trên dữ liệu mới nhất, và lựa chọn ấy có hệ quả tính được. Ở vòng 1, có 40 trong 100 prefix của student rơi vào một vùng lỗi. Sau khi học, ở vòng 2 chỉ còn 10 trong 100. Nếu vòng này ta chỉ học trên dữ liệu mới, vùng lỗi chiếm 10%. Nếu trộn đều cả hai vòng, nó chiếm $(40+10)/200=25\%$. Như vậy trộn dữ liệu cũ giúp mô hình không quên cách xử lý những chỗ từng sai, còn tỉ lệ trộn quyết định ảnh hưởng ấy mạnh cỡ nào. Muốn lần theo được, mỗi dòng dữ liệu cần ghi nó do phiên bản student nào sinh ra và phiên bản teacher nào gắn nhãn, như [OD2](lesson:od-state-coverage) hướng dẫn.

Khi dùng lý thuyết để giải thích lỗi dồn lại, hãy nói đủ ba thứ: student bất đồng với chuyên gia bao nhiêu trên trạng thái của chuyên gia, chuỗi dài bao nhiêu, và lỡ sai thì tốn nhiều nhất bao nhiêu để phục hồi. Nếu môi trường cho sửa sai dễ dàng, kết quả đo được có thể tốt hơn chặn xấu nhất rất nhiều. Và khi so sequence KD với cách có tương tác, giữ nguyên tập nhiệm vụ, số lần hỏi teacher và loss; chỉ đổi nguồn trạng thái.

## MR1.9 | Đọc $(1-\varepsilon)^T$ cho đúng

Code ở MR1.3 tính khả năng chưa lạc bằng $(1-\varepsilon)^T$, với $T$ là số bước. Công thức trông hiển nhiên, nhưng chữ $\varepsilon$ ở đó có nghĩa rất cụ thể: xác suất mắc lỗi ở bước này **khi trước đó chưa mắc lỗi nào**. Nếu xác suất ấy như nhau ở mọi bước, quy tắc nhân cho ngay khả năng không lỗi sau $T$ bước là $(1-\varepsilon)^T$. Không cần giả định các lỗi độc lập với nhau. Thử $\varepsilon=0{,}01$ và $T=100$: xác suất có ít nhất một lỗi là $1-0{,}99^{100}\approx0{,}634$.

:::slow Nhân với nhau mà không cần độc lập?
Cho 100 lượt chạy, $\varepsilon=0{,}1$. Sau bước một, 90 lượt còn sạch. Bước hai ta chỉ hỏi 90 lượt sạch ấy: một phần mười trong số đó lỗi, còn 81, đúng bằng $100\times0{,}9^2$. Còn 10 lượt đã lỗi ở bước một thì sao? Chúng có thể lỗi tiếp cả 10, hoặc không lỗi thêm lần nào. Con số 81 không đổi, vì ta chỉ đếm lượt chưa lỗi. "Lỗi kéo theo lỗi" nằm hết ở nhóm 10 lượt kia.
:::

Từ đây có hai cú nhảy sai rất dễ mắc. Cú thứ nhất: lấy tỉ lệ sai trung bình đo trên trạng thái của chuyên gia rồi cắm vào làm $\varepsilon$. Khi student tự chạy, nó gặp trạng thái khác, nên con số đó không còn dùng được. Cú thứ hai: đọc "có ít nhất một lỗi" thành "nhiệm vụ thất bại". Một agent mở nhầm công cụ có thể nhận ra và làm lại; trong khi một lỗi khác có thể xóa mất file và không cứu được nữa. Muốn đi từ lỗi tới thất bại, bạn phải nói rõ độ dài chuỗi, trạng thái lệch đi thế nào, mỗi lần sai tốn bao nhiêu và có phục hồi được không.

## MR1.10 | DAgger hỏi đúng chỗ, nhưng thầy cũng có giới hạn

Khả năng phục hồi vừa nói đưa ta trở lại chuyện hóa đơn. Student đã vào sai địa chỉ, ta hỏi chuyên gia ngay tại đó và nó học được cách quay lại. Đó là thông tin mà mọi đường đi hoàn hảo của teacher cộng lại cũng không có. Nhưng chuyên gia có thể sai. Chuyên gia có thể dùng quyền truy cập mà student không có. Và nếu file đã bị xóa vĩnh viễn thì lời khuyên hay nhất cũng không đảo ngược được quá khứ. Vì thế cần kiểm tra xem hai bên có nhìn cùng trạng thái và có cùng những hành động khả thi không.

DAgger có bảo đảm lý thuyết dựa trên học trực tuyến kiểu no-regret (tính trung bình qua nhiều vòng, người học thua lựa chọn cố định tốt nhất một khoảng dần về 0), với những giả định của bài toán bắt chước. LLM thì khác: optimizer chạy trên hàm phi lồi, số lần hỏi teacher có hạn, bộ kiểm tra có nhiễu, nên bảo đảm ấy không tự chuyển sang. Khi so behavior cloning, sequence KD và cách có tương tác, hãy xét riêng bốn thứ: **trạng thái nào được thấy, nhãn tốt cỡ nào, student đủ sức không, và đánh giá trên nhiệm vụ gì**. [KD5](lesson:kd-capacity) bàn về giới hạn sức của student, còn [RF1](lesson:rf-moving-objectives) bàn về gradient khi chính mục tiêu cũng thay đổi theo policy.

[[39 quiz]]
.qs
Q: DAgger sinh ra để xử lý vấn đề gì?
A) Ngữ cảnh quá dài
*B) Trạng thái người học gặp phải khác với trạng thái trong dữ liệu của chuyên gia
C) Các lớp của mạng chưa được chuẩn hóa
D) Hàm softmax quá sắc
E: DAgger xin nhãn ngay tại những trạng thái người học tự đi tới, nên dữ liệu có cả cách quay lại khi đã lệch.

Q: Student tự sinh prefix, còn loss tại mỗi prefix là forward KL. Có làm vậy được không?
A) Không, on-policy thì phải dùng reverse KL
*B) Được
C) Chỉ được khi teacher và student giống hệt nhau
D) Chỉ được với mạng CNN
E: Ai sinh prefix và dùng chiều KL nào là hai lựa chọn riêng. Chỉ cần teacher cho xem phân phối token tại prefix đó.

Q: Trong công thức $P(\text{không lỗi})=(1-\varepsilon)^T$, $\varepsilon$ phải là gì?
*A) Xác suất lỗi ở mỗi bước, khi các bước trước chưa lỗi
B) Tỉ lệ sai trung bình đo trên trạng thái của chuyên gia
C) Tỉ lệ nhiệm vụ thất bại
D) Giá trị training loss ở mỗi token
E: Quy tắc nhân xác suất dùng đúng loại xác suất có điều kiện này. Tỉ lệ đo trên trạng thái của chuyên gia không cho biết student sai bao nhiêu trên đường đi của chính nó.

Q: Tại một prefix do student sinh, chuyên gia chỉ ra đúng hành động cần làm. Vậy có chắc cứu được lần chạy đó không?
A) Chắc, vì dữ liệu là on-policy
*B) Không, vì có lỗi đã rồi thì không đảo ngược được
C) Chắc, nếu teacher đủ lớn
D) Chắc, nếu tăng thêm nhiệt độ
E: Hỏi đúng chỗ giúp nhận được lời khuyên đúng lúc. Nhưng file đã xóa thì vẫn mất, chuyên gia có thể nhầm, và có khi hành động ấy cần quyền mà student không có.
[[/]]

[[40 summary]]
.items
- Học trên trạng thái của teacher và nhận phản hồi trên trạng thái của student là hai việc khác nhau. Lỗi dồn lại xuất phát từ khoảng cách giữa hai loại trạng thái ấy.
- Một phương pháp mới cần chỉ ra nó khác ở đâu: bài toán, mục tiêu, dữ liệu hay bằng chứng. Tên mới thì chưa đủ.
[[/]]
