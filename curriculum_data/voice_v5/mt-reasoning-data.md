@lesson mt-reasoning-data | MT5 | Capability Data & Synthetic Reasoning: Teacher, Verifier, Selection Bias & Leakage
@sig meaning.h3.p.p.anim.conceptlab.h3.p.p.h3.p.p.h3.p.p.h3.p.p.anim.h3.p.p.h3.p.p.h3.p.p.code.summary.reflist.quiz
@title
Lời giải do máy viết, do máy chấm: tin được tới đâu?
@short
Dữ liệu suy luận tổng hợp
@lede
Ta nhờ một mô hình mạnh viết hàng loạt lời giải, nhờ một bộ kiểm tra lọc lại, rồi đem dạy mô hình khác. Bộ kiểm tra bắt được 80% lời giải sai. Vậy trong số được giữ lại, bao nhiêu là đúng? Con số ấy không cố định như bạn nghĩ.
@studio
- Hãy bịa ra một lời giải toán có đáp số đúng mà bước giữa sai. Giải thích vì sao bộ chấm đáp số không thấy gì, và mô hình học theo sẽ nhiễm điều gì.
- Tự tính lại 54 lời giải đúng, 8 lời giải sai và tỉ lệ $54/62$. Rồi chỉ ra hai đề viết khác nhau hoàn toàn mà vẫn làm lộ đề kiểm tra.
- Lập thẻ dữ liệu cho một bộ lời giải tổng hợp: nguồn gốc, token nào được chấm, dạng bài nào đã bị lọc mất, cách chấm mẫu bằng người, và những họ đề giữ riêng để đánh giá.
@body

[[0 meaning]]
.why Dữ liệu suy luận tổng hợp rẻ và nhiều, nên rất dễ tin rằng cứ lọc qua là sạch. Bài này giúp bạn tính xem sau khi lọc còn bao nhiêu phần đúng, nhìn ra những gì đã bị lọc mất, và biết mô hình thật sự được dạy điều gì.
.learn
- Tách vai của bên sinh, bên kiểm tra và student, rồi lần được mỗi mẫu về đề gốc của nó.
- Tính tỉ lệ đúng sau khi lọc từ ba con số: tỉ lệ đúng ban đầu, tỉ lệ nhận đúng và tỉ lệ nhận nhầm.
- Phân biệt đáp số đúng, lập luận đúng, việc học theo token và RL dựa trên reward.
.pre PB1 về chiếc máy báo dương mà phần lớn là báo nhầm. LM1 về bộ lọc trang web, cùng một phép tính với bài này. MT1 cho cách nhìn mặt nạ, MT2 cho mã đề gốc và số lượt đọc.
.next MT6 kiểm tra mô hình học từ dữ liệu này có thật sự khá hơn. VR2 dạy cách tự viết bộ kiểm tra, KD1 cho student học cả phân phối của teacher thay vì chỉ lời giải.
[[/]]

## MT5.1 | Dạy "suy luận" là dạy cái gì?

"Ta muốn mô hình suy luận giỏi hơn." Câu này nghe rõ ràng cho tới khi bạn phải đo nó. Giải được đề toán chưa gặp, tìm ra bước sai trong một chứng minh, viết mã qua được bộ test và trả lời dựa trên bằng chứng là bốn năng lực khác nhau. Mid-training có thể cho mô hình đọc thêm toán, mã nguồn, văn bản có cấu trúc hoặc lời giải từng bước.

Nhưng một kho đầy từ khóa toán, hay những lời giải thật dài, chưa chắc tạo ra tín hiệu cho đúng năng lực bạn cần. Hãy chọn bài đo trước, và lấy đề từ nguồn khác với nguồn huấn luyện.

SmolLM3 là một ví dụ thật: nhóm tác giả dùng dữ liệu suy luận tổng hợp ở giữa quá trình, rồi mới có các bước hậu huấn luyện riêng. Nó cho thấy cách ghép các loại dữ liệu, chưa cho thấy cứ thêm lời giải từng bước là mô hình giỏi lên. Khi đọc hay làm theo, bạn nhớ tách bốn thứ: có bao nhiêu mẫu khác nhau, chúng được đọc lại mấy lần, bao nhiêu mẫu qua được bộ lọc, và mô hình cuối làm bài ra sao. Đọc một đề ba lượt không biến nó thành ba đề.

[[4 anim]]
% scene=verify id=anim-mt-reasoning-data-1
.lens Nếu bộ kiểm tra chỉ so hai chuỗi ký tự, câu trả lời đúng nào sẽ bị loại oan?
[[/]]

[[5 conceptlab]]
% model=return_conditioning id=mt-reasoning-data-lab-1
.lens Chọn những lần có điểm cao nhất rồi lặp lại đúng hành động ấy. Kết quả trung bình có còn cao như vậy không, khi may rủi được gieo lại từ đầu?
[[/]]

## MT5.2 | Ba vai trong một dây chuyền

Muốn biết dữ liệu sai ở đâu, phải biết ai đã chạm vào nó. Dây chuyền này có ba bên. **Bên sinh** viết đề và lời giải. **Bên kiểm tra** (verifier) cho qua hoặc loại, theo một tiêu chí nhất định. Student, tức mô hình cần dạy, học từ những gì còn lại. Bên sinh thường là một mô hình mạnh, mà mô hình mạnh vẫn viết sai, vẫn đi đường tắt, vẫn có thể trả lời lạc với nhu cầu thật. Bên kiểm tra thì có thể là phép so đáp số, bộ test chạy được, một luật viết tay, con người, hoặc một mô hình khác.

Ở mỗi bước, hãy ghi mô hình và phiên bản, prompt, cách giải mã, công cụ, luật loại bỏ và mã đề gốc. Nếu chỉ còn lại một điểm số cuối, bạn sẽ không phân biệt được student học thêm kỹ năng hay chỉ thuộc một khuôn lặp đi lặp lại.

Nguy hiểm hơn là lộ đề. Bên sinh có thể đã từng thấy bộ đề kiểm tra, hoặc ta dùng chính bộ đề ấy làm hạt giống. Khi đó hai đề viết khác lời vẫn là một đề. Quy tắc chia theo họ tài liệu ở MT2.5 áp dụng nguyên vẹn: coi mọi biến thể của một đề gốc là một họ và giữ cả họ ở cùng một phía khi chia tập. Đã dùng một benchmark để sinh dữ liệu thì không thể đem điểm trên chính nó ra nói về khả năng làm đề mới.

## MT5.3 | Bộ kiểm tra "đúng 90%" cho ra dữ liệu đúng bao nhiêu?

Trong ba bên, bên kiểm tra là nơi ta đặt nhiều niềm tin nhất, nên hãy đo xem niềm tin ấy đáng bao nhiêu. Ta có 100 lời giải, trong đó 60 đúng, 40 sai. Bộ kiểm tra cho qua 90% lời giải đúng và lỡ cho qua 20% lời giải sai. Đếm thử: $0{,}9\times60=54$ lời giải đúng được giữ, $0{,}2\times40=8$ lời giải sai lọt lưới. Tổng cộng 62 mẫu qua lọc, và tỉ lệ đúng trong số ấy, gọi là precision, là

$$\frac{54}{62}\approx87{,}1\%$$

Đây lại là công thức Bayes, làm bằng cách đếm như ở PB1.4: "nhãn hiếm" đổi thành "lời giải đúng", "máy báo dương" đổi thành "được cho qua". Để ra được con số này ta cần cả ba thứ: tỉ lệ đúng ban đầu, tỉ lệ nhận đúng và tỉ lệ nhận nhầm. Câu "bộ kiểm tra đúng 90%" chỉ cho bạn một.

Vì thế $87{,}1\%$ không đi theo bộ kiểm tra như một nhãn chất lượng. Chuyển sang nhóm đề khó hơn, nơi lời giải đúng hiếm hơn, tỉ lệ đúng sau lọc giảm dù hai tỉ lệ kia đứng yên; MT5.8 sẽ tính thử. Mà nếu bộ kiểm tra là một mô hình học được, chính hai tỉ lệ kia cũng có thể đổi khi gặp loại đề lạ.

Trong ví dụ này ta biết trước đáp án vì đó là số giả định. Ngoài đời bạn không có cột "thật sự đúng", nên phải lấy mẫu ra kiểm tay.

## MT5.4 | Đáp số đúng, bài giải sai

Phép tính vừa rồi còn giấu một câu hỏi: "đúng" là đúng cái gì? Một bạn học sinh rút gọn $\frac{16}{64}$ bằng cách gạch hai số 6 và được $\frac14$. Đáp số đúng, cách làm sai hoàn toàn. Bộ chấm chỉ nhìn đáp số sẽ cho qua, và nếu lời giải ấy vào tập huấn luyện, student học luôn trò gạch số.

Mã nguồn cũng vậy: qua được bộ test chưa chắc đúng với những đầu vào bộ test chưa phủ. Lỗi theo chiều ngược lại cũng có, khi lập luận tốt nhưng ghi đáp số sai định dạng nên bị loại oan. Muốn dạy từng bước, bạn phải có cách kiểm từng bước.

Cụ thể, hãy xem đề, lời giải và đáp số có khớp nhau không, phân loại lỗi, rồi đưa một phần mẫu cho người chấm độc lập theo thang điểm rõ ràng. Với toán, ghi điều kiện của biểu thức. Với mã, tách ba chuyện: chạy đúng, bộ test phủ tới đâu, chạy trong môi trường nào.

Với văn bản mở, khi các giám khảo bất đồng thì giữ lại sự bất đồng ấy như một thông tin. Lấy theo số đông rồi xóa dấu vết là bạn đang làm phép đo trông chắc chắn hơn thực tế.

[[18 anim]]
% scene=textpipe id=anim-mt-reasoning-data-2
[[/]]

## MT5.5 | Student được chấm trên chữ nào?

Giả sử đã có một bộ lời giải sạch. Nó đang ở dạng hội thoại, nhưng định dạng chưa cho biết student học gì. Bạn có thể chấm cả đề lẫn lời giải, hoặc chỉ chấm lời giải.

Rồi tới cách lấy trung bình, câu chuyện của MT4.8 trong một bộ dữ liệu khác. Tính theo token thì một lời giải dài 2.000 token có tiếng nói gấp mười lần lời giải 200 token. Tính trung bình trong từng mẫu trước thì hai bên ngang nhau. Hãy ghi rõ đoạn được chấm, cách cắt, EOS, luật dừng và mẫu số, như [SF1](lesson:sft-objective) đã làm và [PG5](lesson:pg-weighting) sẽ làm lại cho RL.

Có hai tình huống loss trông ổn mà bài học đã hỏng. Thứ nhất, lời giải quá dài bị cắt trước khi tới đáp số. Từng token vẫn được chấm, nhưng student chỉ thấy người ta suy nghĩ mà không bao giờ thấy kết luận. Thứ hai, bộ lọc bỏ bớt những đoạn khó, loss đẹp lên vì đề dễ đi. Vì vậy hãy so điểm trên nhiệm vụ, kèm ngân sách và số lượt đọc. Loss tính với hai mặt nạ hoặc hai kho dữ liệu khác nhau không đo khả năng suy luận.

## MT5.6 | Những bài toán lặng lẽ biến mất

Tới giờ ta chỉ nhìn những gì qua được bộ lọc. Hãy nhìn cả những gì đã mất. Một mẫu có mặt trong tập cuối khi hai chuyện cùng xảy ra: bên sinh viết ra nó, rồi bên kiểm tra cho nó qua. Vì vậy phần của mỗi loại mẫu sau khi lọc tỉ lệ với tích

$$P(\text{được viết ra})\times P(\text{được cho qua})$$

Hai thừa số này cùng ưu ái những bài dễ kiểm, định dạng quen, chủ đề bên sinh đã giỏi. Bài khó và lạ rơi rụng cả hai lần.

:::slow Bài khó mất hai lần thì còn bao nhiêu?
Giả sử nơi bạn định dùng, một nửa số câu hỏi là khó. Bên sinh viết 100 mẫu, nhưng nó ngại bài khó nên chỉ có 20 mẫu khó, 80 mẫu dễ. Đó là lần mất thứ nhất. Bộ kiểm tra cho qua ba phần tư mẫu dễ và một phần tư mẫu khó, còn lại 60 mẫu dễ, 5 mẫu khó. Đó là lần mất thứ hai. Bài khó giờ chiếm $5/65\approx7{,}7\%$ tập huấn luyện, so với một nửa ngoài đời.
:::

Hậu quả là student có thể đạt điểm cao trên cả tập huấn luyện lẫn tập kiểm tra sinh từ cùng một dây chuyền, rồi lúng túng trước câu hỏi thật.

Giữ một bảng đếm theo lĩnh vực, độ khó, độ dài và cách kiểm tra, trước và sau lọc, bạn sẽ thấy ngay phần nào đang teo lại.

Đừng dùng số cách diễn đạt để đo độ đa dạng. Hai lời giải viết khác lời cho cùng một đề cho student ít thứ mới hơn hai đề có cấu trúc toán khác nhau. Lab minh họa phần này bằng hai đoạn chữ khác hẳn nhau nhưng chung mã đề gốc: so mã băm thì không thấy trùng, so mã gốc thì thấy ngay đề đã lọt sang tập kiểm tra. Nó cho bạn một phép kiểm nên có, chưa phải thuật toán tìm trùng theo nghĩa. Với kỹ năng hiếm, hãy đo riêng, đừng nhìn tổng số chuỗi khác nhau.

## MT5.7 | Chặng tiếp theo: SFT, distillation hay RL?

Dữ liệu sạch và đủ dạng rồi vẫn chưa phải điểm cuối. Học xong lời giải, mô hình có thể vẫn chưa biết trình bày đúng mẫu, chưa theo chỉ dẫn tốt hoặc quá tự tin. Những việc ấy thường dành cho giai đoạn sau. Khi đánh giá ở giữa chừng, hãy dùng đúng cách hỏi cho đúng loại mô hình: đưa khuôn hội thoại lạ cho một mô hình gốc có thể khiến nó trông kém hơn thực lực.

Cũng cần gọi đúng tên việc mình làm. Học từng token trong lời giải của teacher là học có giám sát hoặc distillation. RLVR thì khác: mô hình đang học tự viết lời giải, bộ kiểm tra cho reward, và mô hình được cập nhật theo reward ấy. Bộ kiểm tra có thể là một, nhưng ở đây nó gác cửa cho dữ liệu, còn ở RLVR nó chấm chính học trò. [KD1](lesson:kd-distributions) và [VR1](lesson:vr-foundations) đi sâu vào từng hướng.

Muốn biết hướng nào hợp với mình, hãy so công bằng như MT6 sẽ chỉ: cùng checkpoint, cùng ngân sách tính toán và dữ liệu, cùng họ đề giữ riêng, cùng bước hậu huấn luyện.

Trước khi xin thêm dữ liệu hay đổi bộ lọc, hãy viết thẻ dữ liệu: nguồn gốc, đoạn được chấm, số mẫu qua lọc, phần đã mất, giới hạn của bộ kiểm tra, và điều bạn định khẳng định. Nói "dữ liệu này tốt hơn" thì phải chỉ ra được quan sát nào sẽ khiến bạn rút lại câu đó.

## MT5.8 | Cùng bộ kiểm tra, đề khó hơn

Giờ ta giữ lời hứa ở MT5.3. Vẫn bộ kiểm tra cũ: nhận 90% lời giải đúng, nhận nhầm 20% lời giải sai. Nhưng đề khó hơn, nên chỉ 20 trong 100 lời giải là đúng. Số đúng được giữ là $0{,}9\times20=18$. Số sai lọt lưới là $0{,}2\times80=16$. Tỉ lệ đúng sau lọc còn $18/34\approx52{,}9\%$.

Gần một nửa dữ liệu "đã kiểm tra" là sai, mà bộ kiểm tra không hề kém đi. Nếu bạn mang con số $87{,}1\%$ của nhóm đề trước sang đây, bạn đã đánh giá quá cao dữ liệu của mình rất nhiều. Có thể bạn thấy quen: LM1.6 cho ra đúng tỉ lệ này với một bộ lọc trang web, vì ba con số đầu vào giống hệt nhau.

:::far Con số nào thật sự thuộc về bộ kiểm tra?
Thay vì phần trăm, hãy theo dõi tỉ số đúng : sai. Nhóm đề dễ đi từ $60:40=1{,}5$ lên $54:8=6{,}75$. Nhóm đề khó đi từ $20:80=0{,}25$ lên $18:16=1{,}125$. Cả hai được nhân với cùng một số, $0{,}9/0{,}2=4{,}5$, và số ấy thì đi theo bộ kiểm tra từ nhóm này sang nhóm kia. SI2.3 dùng cách nhìn này để lọc rồi học qua nhiều vòng. Còn nếu bạn cho cùng bộ kiểm tra chấm lại đúng các lời giải đã qua, tỉ số có được nhân thêm $4{,}5$ không?
:::

Với dữ liệu thật, bạn chỉ thấy bao nhiêu mẫu được cho qua. Con số ấy không tự cho biết tỉ lệ đúng ban đầu hay hai tỉ lệ của bộ kiểm tra, nên phải lấy mẫu rồi chấm tay. Cách lấy mẫu cũng quyết định bạn được phép kết luận gì: chỉ chấm những bài dễ đọc, hoặc chỉ nhìn đáp số, thì kết luận chỉ nói về chừng ấy. Trước khi tăng lượng dữ liệu tổng hợp, hãy ghi lại cách chọn mẫu, thang chấm và những loại lỗi mà bộ kiểm tra vốn không được thiết kế để bắt.

[[28 code]]
.title MT5 · Lọc 100 lời giải và tìm đề bị lộ
.prompt Tính tay số lời giải đúng, sai được giữ và tỉ lệ đúng sau lọc khi 60 trên 100 lời giải là đúng. Rồi đổi còn 20 lời giải đúng và đoán tỉ lệ mới trước khi chạy. Ở phần hai, hãy đoán xem so mã băm và so mã đề gốc sẽ cho hai câu trả lời khác nhau thế nào.
.explain Nhóm đề đầu cho $54/62\approx87{,}1\%$. Phần hai không tìm thấy mã băm nào trùng, nhưng đề gốc A nằm ở cả hai tập. Số lượng là giả định, không bộ kiểm tra nào được chạy, và phép so theo mã gốc chỉ tốt khi bạn tin được chính các mã ấy.
[[/]]

[[29 summary]]
.items
- Lời giải do teacher viết và được bộ kiểm tra cho qua vẫn có thể sai, kể cả khi đáp số đúng.
- Tỉ lệ đúng sau lọc phụ thuộc tỉ lệ đúng ban đầu và hai tỉ lệ lỗi của bộ kiểm tra. Cùng một bộ kiểm tra, đề khó hơn cho dữ liệu bẩn hơn. Lọc còn làm mất dần những dạng bài hiếm.
- Trước khi nói mô hình giỏi lên, hãy chia tập theo họ đề, ghi rõ đoạn được chấm và cách lấy trung bình, và hỏi mô hình qua đúng giao diện của nó.
[[/]]

[[30 reflist]]
[[/]]

[[31 quiz]]
.qs
Q: Có 100 lời giải, 60 đúng. Bộ kiểm tra nhận 90% lời giải đúng và nhận nhầm 20% lời giải sai. Trung bình có bao nhiêu lời giải đúng và sai được giữ?
*A) 54 và 8
B) 60 và 20
C) 90 và 20
D) 54 và 2
E: $0{,}9\times60=54$ và $0{,}2\times40=8$. Mỗi tỉ lệ nhân với đúng nhóm của nó, không nhân với cả 100.

Q: Vậy tỉ lệ đúng trong số được giữ là bao nhiêu?
A) $90\%$
*B) $54/62\approx87{,}1\%$
C) $80\%$
D) $54\%$
E: Chia số đúng được giữ cho tổng số được giữ, là $54+8=62$. Chia cho 100 là trả lời một câu hỏi khác.

Q: Đáp số qua được bộ chấm chính xác. Mọi bước trong lời giải có chắc là đúng không?
A) Có, đáp số đúng thì cách làm phải đúng
B) Có, nếu lời giải đủ dài
*C) Không, bộ chấm chỉ xác nhận đúng tiêu chí của nó
D) Có, nếu bên sinh là mô hình mạnh
E: Bước sai hoặc đường tắt vẫn có thể ra đáp số đúng. Muốn dạy cách làm thì phải kiểm cả cách làm.

Q: Hai cách viết lại của cùng một đề, mã băm khác nhau, một bản ở tập huấn luyện, một bản ở tập kiểm tra. Chuyện này có sao không?
A) Không sao, chúng độc lập với nhau
B) Không cần kiểm, vì mã băm khác nhau
C) Không thể coi là lộ đề theo bất kỳ nghĩa nào
*D) Có, đề kiểm tra đã lộ qua họ của nó nên phải chia lại theo đề gốc
E: So từng chữ sẽ bỏ sót các biến thể cùng gốc. Student đã được học cấu trúc bài toán trước khi thi.

Q: Lọc mẫu bằng một bộ kiểm tra có thể làm thay đổi điều gì?
*A) Chủ đề, độ khó và định dạng của phần còn lại
B) Chỉ kích thước file
C) Không gì cả, vì phân phối lấy mẫu giữ nguyên
D) Mọi nhãn trở thành đúng tuyệt đối
E: Phân phối sau lọc bằng phân phối sinh nhân với xác suất được cho qua, rồi chuẩn hóa. Dạng nào khó kiểm hoặc hay bị loại sẽ ít dần.

Q: Dữ liệu suy luận lưu ở dạng hội thoại. Biết vậy đã đủ để nói token nào có loss chưa?
A) Đủ, mọi token đều có loss
*B) Chưa, phải xem mặt nạ và cách lấy trung bình trong mã
C) Đủ, chỉ phần trợ lý có loss
D) Đủ, dạng hội thoại không có target
E: Định dạng chỉ cho biết ai nói câu nào. Token nào được chấm là do mặt nạ trong mã huấn luyện quyết định.
[[/]]
