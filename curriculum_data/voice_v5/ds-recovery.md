@lesson ds-recovery | DS2 | Phục hồi RL/OPD Đúng Trạng thái: Failure-Conditioned Sampling, Token WAL, RNG, Tool Effects & Commit Boundaries
@sig meaning.h3.p.anim.conceptlab.h3.p.formula.p.h3.p.h3.p.h3.p.h3.p.h3.p.code.summary.reflist.quiz
@title
Máy hỏng giữa chừng: phục hồi thế nào cho đúng?
@short
Phục hồi đúng sau sự cố
@lede
Máy sập, bạn bật lại, mọi thứ chạy tiếp như chưa có gì xảy ra. Nhưng dữ liệu có bị lệch không? Có batch nào học hai lần không? Có lệnh nào vừa chạy lại lần thứ hai ngoài đời thật không?
@studio
- Hai bạn tranh luận. Bạn thứ nhất: "Sinh tiếp bằng số ngẫu nhiên mới là sai." Bạn thứ hai: "Giữ cùng seed thì chắc chắn ra cùng câu trả lời." Hãy chỉ cho mỗi người thấy mình nhầm ở đâu.
- Tự suy ra tỉ lệ câu ngắn $1/(1+0{,}8^4)$ và độ dài trung bình $3{,}1623$. Rồi giải thích phải làm gì khi nhật ký ghi tới token 3 mà bản lưu cache đã tới token 5.
- Một agent mất câu trả lời ngay sau khi lệnh đã chạy ở máy chủ. Hãy viết danh sách những thứ cần ghi lại để phục hồi: sandbox, mã của lệnh, lần cập nhật nào đã dùng dữ liệu nào, và những việc còn dang dở.
@body

[[0 meaning]]
.why "Hệ thống của tôi phục hồi được" có thể mang ba nghĩa rất khác nhau. Bài này giúp bạn gọi đúng tên từng nghĩa, rồi biết cần lưu gì để đạt được nó mà không làm lệch dữ liệu hay lặp lại hành động.
.learn
- Tính được dữ liệu lệch đi bao nhiêu khi câu dở bị bỏ, và biết khi nào không lệch.
- Kể ra những trạng thái cần lưu để viết tiếp, và để tái tạo y hệt một chuỗi.
- Tách ba chuyện: agent bắt kịp trong sandbox còn nguyên, lệnh không chạy hai lần, và trainer không học hai lần cùng một batch.
.pre Chương 9 về WAL và sandbox của DeepSeek; SD8 về những gì cần ghi khi sinh, KV3 về khi nào cache còn đúng; TM1 về phiên bản đã viết từng token, TM2 về dữ liệu bị lọc; NE2 về câu bị bỏ và câu dang dở; FW3 và OP3 về phía trainer.
.next DS3 về đổi trọng số khi câu còn viết dở, KC3 về rollout tạm dừng rồi chạy tiếp, A5 và A6 về agent và công cụ, MR9 về đánh giá.
[[/]]

## DS2.1 | Bạn muốn phục hồi tới mức nào?

Một máy chủ đang viết dở câu trả lời thì tắt. Khi bật lại, bạn có thể đòi hỏi ba điều, từ dễ tới khó: viết tiếp đúng yêu cầu cũ từ phần đã có; bảo đảm câu cuối cùng vẫn tuân theo đúng phân phối của mô hình; hoặc tái tạo chính xác từng bit chuỗi mà máy định viết.

Đòi hỏi thứ hai nhẹ hơn thứ ba nhiều. Những token chưa được rút thì chưa tồn tại, nên rút chúng bằng số ngẫu nhiên mới, từ đúng xác suất có điều kiện, là hợp lệ. Giống như bạn đã tung đồng xu ba lần, ghi lại rồi làm rơi mất đồng xu: tung tiếp bằng một đồng xu cân khác, dãy kết quả vẫn là dãy ngẫu nhiên đúng luật. Chỉ khi cần y hệt chuỗi cũ bạn mới phải lưu trạng thái của bộ sinh số ngẫu nhiên và giữ nguyên cách tính.

Sinh xong câu trả lời cũng chưa hết chuyện. Câu ấy phải tới trainer đúng số lần, và nếu là agent thì còn những việc nó đã làm ra bên ngoài. Ta sẽ đi theo thứ tự đó: dữ liệu có lệch không, trạng thái có khớp không, rồi mới tới trainer và công cụ. WAL (nhật ký ghi trước) và sandbox mà [chương 9](lesson:deepseek) mới lướt qua sẽ được mở ra xem ở từng chặng.

:::far Đúng phân phối mà không trùng từng chữ
Khoảng cách giữa mức hai và mức ba bạn đã gặp ở [SD7](lesson:sd-speculation). Speculative sampling cho câu trả lời tuân đúng phân phối của mô hình lớn, nhưng cùng seed vẫn ra câu khác so với cách sinh thường, vì hai thuật toán tiêu số ngẫu nhiên theo cách khác nhau. Ai so từng token rồi kết luận nó sai thì đã đòi mức ba trong khi lời hứa chỉ ở mức hai. Phục hồi sau sự cố cũng vậy: hãy chọn mức trước, rồi mới viết bài kiểm tra.
:::

[[3 anim]]
% scene=wal id=anim-ds-recovery-1
.lens Chạy hai lần, một lần có nhật ký, một lần không. Sau khi máy hỏng, các bước 4 tới 6 được làm lại khác nhau thế nào?
[[/]]

[[4 conceptlab]]
% model=information id=ds-recovery-lab-1
.lens Coi $p(A)$ là tỉ lệ câu ngắn mà mô hình thật sự sinh ra, $q(A)$ là tỉ lệ trainer nhìn thấy sau khi câu dở bị bỏ. Đặt $0{,}5$ và $0{,}71$ rồi đọc KL để thấy hai phân phối lệch nhau bao nhiêu.
[[/]]

## DS2.2 | Bỏ câu dở thì còn lại những câu nào?

Cách phục hồi lười nhất là bỏ câu đang viết dở và sinh câu mới. Để biết nó gây ra chuyện gì, gọi $P(\tau)$ là xác suất mô hình sinh ra câu $\tau$, và $a(\tau)$ là xác suất câu ấy viết xong và được nhận trong một lần thử. Các lần thử độc lập, hỏng thì bỏ, làm lại tới khi nhận được một câu. Câu $\tau$ chỉ tới tay bạn khi nó vừa được sinh vừa sống sót, nên:

[[7 formula]]
% công thức (giữ nguyên): P_{\rm accept}(\tau)={P(\tau)a(\tau)\over\mathbb E_{\tau\sim P}[a(\tau)]}\quad\text{khi denominator dương.}
.cap Tử số là "được sinh và sống sót". Mẫu số là xác suất sống sót nói chung, chia vào để tổng bằng 1.
[[/]]

Thử với hai độ dài 2 và 6, mỗi loại chiếm $1/2$. Mỗi bước token, máy sống sót với xác suất $4/5$, nên $a(L)=(4/5)^L$. Tỉ lệ câu dài 2 sau khi chọn lọc là

$$\frac{(4/5)^2}{(4/5)^2+(4/5)^6}=\frac{1}{1+(4/5)^4}\approx0{,}7094$$

:::slow Đếm bằng một trăm câu mỗi loại
Cho mô hình viết 100 câu dài 2 và 100 câu dài 6. Câu dài 2 phải qua hai bước, còn lại $100\times0{,}8\times0{,}8=64$ câu. Câu dài 6 phải qua sáu bước, còn khoảng 26 câu. Trainer nhận được 90 câu, trong đó 64 câu ngắn, tức khoảng 71%. Chỗ bị ngắt được thử lại bằng câu mới, nhưng câu mới cũng qua đúng cái sàng ấy, nên chạy bao nhiêu vòng thì tỉ lệ vẫn quanh 71%.
:::

Độ dài trung bình tụt từ $4$ xuống khoảng $3{,}1623$. Trainer không hề biết: mọi câu nó nhận đều trọn vẹn, chỉ là câu dài đã vắng mặt bớt. Đây là ví dụ tự đặt. Ngoài thực tế, thời gian chạy còn phụ thuộc công cụ và mạng, nên mức lệch phải đo.

Bản thân việc sinh lại không gây lệch. Nếu $a(\tau)$ là cùng một số dương cho mọi câu, nó triệt tiêu và phân phối giữ nguyên. Nếu bạn viết tiếp chính yêu cầu cũ cho tới khi xong, không câu nào bị loại, công thức trên cũng không áp dụng. Vì vậy khi đánh giá một hệ thống, hãy hỏi về luật chơi của nó: hỏng thì làm gì, thử lại mấy lần, hạn chót ra sao, câu nào được nhận.

Nếu đã lỡ lệch, có khi bù được bằng cách chia trọng số cho $a(\tau)$, tức importance weight ở [F1](lesson:g1-prob). Điều kiện là bạn biết $a(\tau)$ và nó luôn dương. Loại câu chưa bao giờ sống sót thì không trọng số nào gọi về được. [TM2](lesson:tm-selection-bias) phân tích kỹ chuyện này.

## DS2.3 | Phải cất những gì để viết tiếp?

Muốn không bỏ câu nào thì phải viết tiếp được. Thử đóng vai chiếc máy vừa khởi động lại. Bạn cần biết mình đang trả lời ai (ID yêu cầu, prompt, template), đã viết tới đâu (các token đã ghi), ai đang viết (phiên bản trọng số và adapter), viết theo luật nào (nhiệt độ, các phép lọc, trạng thái ngữ pháp), đang ở vị trí nào (mặt nạ, vị trí, cửa sổ), và khi nào phải dừng (ngân sách, token kết thúc). Muốn ra y hệt chuỗi cũ thì thêm bộ đếm số ngẫu nhiên, ghi rõ nó ứng với token thứ mấy.

KV cache là phần có thể dựng lại. Còn bản lưu khớp với phần đã viết thì dùng, mất thì chạy lại phần đó qua mô hình. Riêng các kiến trúc attention lai còn vài trạng thái đệm khác, đừng cho rằng chỉ có K và V.

Chuyện khó hơn là trọng số đổi giữa chừng. Cách dễ nhất là ghim phiên bản cho tới khi câu viết xong. Nếu cho phép đổi, câu trả lời sẽ là sản phẩm của nhiều phiên bản nối nhau, và mỗi đoạn phải ghi phiên bản cùng log-xác suất của đúng bản đã viết nó. Một lỗi hay gặp là khôi phục bằng checkpoint mới nhất, rồi dùng chính nó chấm lại mọi token và coi đó là log-xác suất lúc sinh. Con số vẫn ra, tỉ số vẫn tính được, chỉ là sai. [TM1](lesson:tm-policy-laws), [SD8](lesson:sd-protocol) và [KV3](lesson:kv-validity) đi sâu vào từng phần.

Có WAL theo từng token vẫn chưa phải là xong. Nhật ký giữ được phần đã viết. Để dữ liệu không lệch, hệ thống còn phải viết tiếp từ đúng xác suất, và không âm thầm loại những yêu cầu chạy chậm. Khi có hạn chót hay giới hạn số lần thử, sẽ luôn có việc dang dở, hãy báo cáo chúng theo cách của [NE2](lesson:ne-scheduling). Cùng seed cũng chưa đủ để ra từng bit giống nhau, vì cách gom batch, kernel hay thứ tự dùng số ngẫu nhiên có thể đã khác.

## DS2.4 | Nhật ký tới token 3, cache tới token 5

Giữa các thứ phải cất, cặp hay lệch nhau nhất là nhật ký và cache. WAL là ý tưởng lâu đời của cơ sở dữ liệu: ghi nhật ký xuống nơi bền vững trước, rồi mới coi thay đổi là an toàn. Tài liệu PostgreSQL 18 trong phần nguồn giải thích nguyên lý đó. Nhật ký token của một dịch vụ sinh câu có định dạng và kiểu hỏng riêng, nhưng câu hỏi trung tâm thì giống: *đã ghi* nghĩa là đã nằm ở đâu? Nằm trong RAM, hay đã gửi đi mà chưa có xác nhận, thì mất điện là mất.

Giờ tới tình huống trong tiêu đề. Máy bật lên, nhật ký bền vững có 3 token, còn bản lưu KV đã chứa 5. Nếu cứ dùng cache ấy rồi nạp thêm token 4 và 5, hai token này sẽ được tính hai lần. Lấy số lớn hơn cho nhanh cũng không ổn, vì token 4 và 5 chưa hề được ghi nhận. Cách đúng là bỏ cache lệch và dựng lại từ 3 token đã ghi, hoặc tìm một cặp nhật ký và cache khớp nhau.

Chiều ngược lại thì dễ hơn: nhật ký tới 5, cache tới 3. Ta chạy token 4 và 5 qua mô hình, đúng một lần, rồi sinh token 6.

Rắc rối nhất là khi phía nhận đã thấy tới token 5 mà nhật ký mới bền tới token 3. Sau khi máy hỏng, có thể có token bị mất hoặc gửi trùng. Muốn tránh, phải định sẵn thứ tự giữa việc ghi bền và việc báo ra ngoài. Nhiều hệ thống gom vài token ghi một lần cho đỡ tốn, đổi lại khi hỏng sẽ mất nhiều token hơn. Báo cáo của DeepSeek không cho biết từng chi tiết này, nên khi đọc hãy đánh dấu chỗ chưa rõ thay vì tự điền.

## DS2.5 | Trainer có học hai lần cùng một batch không?

Phục hồi phía sinh câu xong, ta sang phía học. Trainer dùng rollout $R$ cho lần cập nhật $k$, lưu trọng số, rồi sập ngay trước khi báo "đã xong". Bộ điều phối không nhận được tin, tưởng $R$ chưa dùng nên gửi lại. Thế là $R$ được học hai lần.

Lọc trùng theo ID yêu cầu ở hàng đợi sinh câu không giải quyết được, vì chuyện xảy ra ở phía sau. Cái thiếu là một mối nối giữa hai thứ phải đi cùng nhau: trạng thái huấn luyện (trọng số, optimizer, bộ chỉnh thang, số ngẫu nhiên) và vị trí dữ liệu đã học tới đâu. Một cách làm khả thi là ghi cả hai vào cùng một bản kê của checkpoint, kèm số thứ tự lần cập nhật. Khi phục hồi, chọn một bản kê trọn vẹn rồi chạy lại những gì sau nó. Đây là gợi ý thiết kế, báo cáo không nói họ đã làm vậy.

Đừng chữa bằng cách cấm mọi lần lặp, vì nhiều công thức cố ý học một rollout qua vài epoch. Hãy đặt tên cho từng lần dùng, ví dụ (ID rollout, epoch, lượt cập nhật), rồi chỉ chặn những lần trùng tên. [FW3](lesson:fw-post) theo chân một bản ghi đi qua các dịch vụ, còn [OP3](lesson:opt-training-step) phân biệt số lần thử cập nhật với số lần cập nhật thành công.

## DS2.6 | Lệnh đã chạy nhưng câu trả lời bị mất

Chuyện học hai lần còn nằm trong nhà mình. Với agent, thứ bị lặp có thể ở tận máy chủ của người khác. Một bộ đếm đang ở 0. Agent gửi lệnh "cộng 1". Máy chủ cộng xong, bộ đếm thành 1, nhưng câu trả lời rơi mất trên đường về. Agent chờ mãi không thấy, bèn gửi lại. Bộ đếm thành 2.

Bạn đã gặp chuyện này khi bấm thanh toán, trang web đứng hình, và không biết có nên bấm lần nữa. Nhìn từ phía mình, "lệnh chưa tới" và "lệnh đã chạy nhưng tin về bị mất" giống hệt nhau. Ghi nhật ký "đã gửi" ở phía agent không phân biệt được hai trường hợp.

Lời giải nằm ở phía máy chủ. Mỗi hành động mang một mã riêng. Máy chủ ghi mã cùng kết quả vào đúng lúc thực hiện, trong cùng một lần không thể tách rời. Lần sau thấy mã cũ, nó trả lại kết quả 1 đã lưu và không cộng nữa. Đây vẫn là cách đặt tên cho từng lần dùng ở mục DS2.5, chỉ khác là lần này phía nhận giữ cuốn sổ tên.

Mã phải đại diện cho **ý định**, không phải nội dung. Hai lệnh "cộng 1" giống hệt nhau có thể là hai lần cộng cố ý, nên lấy hash của tham số làm mã là không đủ. Ngược lại, nếu cùng mã mà nội dung khác nhau thì nên từ chối, vì có gì đó đã sai.

Khi máy chủ không hỗ trợ mã như vậy, bạn cần cách khác, chẳng hạn đọc trạng thái thật rồi đối chiếu trước khi thử lại. Nhật ký token, dù kỹ tới đâu, không tự làm được việc này. Bài của AWS Builders' Library trong phần nguồn nói về cách ghi mã yêu cầu cùng với tác động. Lab bên dưới mô phỏng một bộ đếm như thế, không có mạng và không có nhiều người gọi cùng lúc.

## DS2.7 | Bắt kịp trong sandbox cũ, hay dựng lại sandbox mới?

Agent bị ngắt rồi quay lại. Nếu sandbox của nó còn nguyên, mọi việc nhẹ nhàng: phát lại kết quả các lệnh đã lưu, agent đọc và bắt kịp, không lệnh nào phải chạy lại. Báo cáo ở §5.2.5 mô tả DSec làm như vậy, giữ tài nguyên sandbox khi tác vụ huấn luyện bị ngắt.

Nếu sandbox đã mất, đọc lại dòng "đã tạo file" không làm file xuất hiện, và lệnh tiếp theo sẽ hỏng. Lúc này cần bản chụp hệ thống file và tiến trình, hoặc một quy trình dựng lại đúng trạng thái. Mạng, đồng hồ, các sự kiện ngẫu nhiên và dịch vụ bên ngoài lại là chuyện riêng. Vì vậy cách làm của DSec không nên được hiểu thành "mọi dịch vụ bên ngoài đều quay lui được".

Ta gom cả bài thành một phiếu phục hồi. Phiếu ghi: mô hình, phần đã viết và bộ đếm số ngẫu nhiên; bản chụp sandbox và nhật ký tới đâu; mã và kết quả của từng lệnh, cùng những lệnh không rõ đã chạy chưa; mã giao nhận và lần học; những việc còn dang dở. Để kiểm tra, chạy cùng một việc hai lần, một lần trơn tru và một lần bị ngắt, rồi so phần đã viết, xác suất, trạng thái môi trường, số bản ghi trùng và chi phí. Khi báo cáo, hãy nói rõ bạn đã đạt mức nào trong ba mức ở đầu bài.

[[19 code]]
.title DS2 · Bộ đếm có nhớ mã lệnh
.prompt Đoán trước bốn số được in ra khi agent gọi `op-1`, gọi lại `op-1`, rồi gọi `op-2`. Sau đó đoán cách phục hồi khi nhật ký có 3 token mà cache đã tới 5. Thử gọi `op-1` với số cộng khác 1 xem chuyện gì xảy ra.
.explain Kết quả là `1 1 2 2`: lần gọi lại nhận kết quả cũ, còn `op-2` có mã mới nên được cộng thật dù nội dung y hệt. Dòng cuối chọn cách bỏ cache lệch và dựng lại từ phần đã ghi. Chương trình *giả định* việc cộng và việc ghi mã xảy ra cùng lúc. Trong hệ thống thật, đó chính là phần khó, và đoạn mã này chưa bảo đảm được nó.
[[/]]

[[20 summary]]
.items
- Sinh lại bằng số ngẫu nhiên mới chưa gây lệch. Lệch xảy ra khi khả năng được nhận phụ thuộc vào chính câu trả lời, ví dụ câu dài dễ bị ngắt hơn.
- Nhật ký, cache, số ngẫu nhiên, phiên bản mô hình và bộ giải mã phải cùng dừng ở một điểm. Viết tiếp đúng phân phối dễ hơn nhiều so với tái tạo y hệt.
- Nhật ký token không ngăn được lệnh chạy hai lần hay batch học hai lần. Việc đó cần mã hành động ở phía máy chủ và bản kê checkpoint ở phía trainer.
[[/]]

[[21 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[22 quiz]]
.qs
Q: Một nửa số câu dài 2, một nửa dài 6. Câu dài $L$ sống sót với xác suất $0{,}8^L$, hỏng thì bỏ. Trong các câu được nhận, câu ngắn chiếm bao nhiêu?
A) $0{,}5$
*B) $1/(1+0{,}8^4)\approx0{,}7094$
C) $0{,}8^6$
D) $1$
E: So $0{,}5\times0{,}8^2$ với $0{,}5\times0{,}8^6$ rồi chuẩn hóa. Câu ngắn sống sót dễ hơn nên chiếm nhiều hơn một nửa.

Q: Vẫn bỏ và sinh lại, nhưng lần này mọi câu có cùng một xác suất được nhận, lớn hơn 0. Phân phối các câu được nhận ra sao?
A) Vẫn nghiêng về câu ngắn
B) Trở thành phân phối đều
*C) Giữ nguyên $P$ như ban đầu
D) Không xác định được
E: Hằng số ấy có mặt ở cả tử và mẫu nên triệt tiêu. Bản thân việc sinh lại không gây lệch.

Q: Nhật ký bền vững có 3 token, bản lưu KV đã chứa 5 token. Làm gì để viết tiếp cho đúng?
A) Nạp thêm token 4 và 5 vào cache đang có
B) Lấy mốc lớn hơn là 5
C) Sửa con số độ dài của cache thành 3
*D) Dựng lại cache từ 3 token đã ghi, hoặc dùng một cặp khớp nhau
E: Nạp thêm sẽ tính token 4 và 5 hai lần. Sửa mỗi con số độ dài thì nội dung bên trong cache vẫn là của 5 token.

Q: Máy chủ đã cộng xong nhưng câu trả lời bị mất. Cần gì để thử lại mà không cộng thêm lần nữa?
*A) Mã hành động được máy chủ ghi cùng lúc với tác động
B) Nhật ký token đầy đủ ở phía agent
C) Một seed mới cho lần thử sau
D) Cứ chạy lại lệnh, vì chưa thấy trả lời
E: Từ phía agent, lệnh chưa tới và tin về bị mất trông giống hệt nhau. Chỉ máy chủ, hoặc việc đọc lại trạng thái thật, mới phân biệt được.

Q: Sandbox mới hoàn toàn trống. Agent đọc lại dòng "đã tạo file" trong nhật ký. File có ở đó không?
A) Có, vì nhật ký ghi như vậy
*B) Không, phải có bản chụp hoặc quy trình dựng lại
C) Có, nếu dùng cùng teacher
D) Có, nếu còn đủ token ID
E: Đọc lại nhật ký chỉ giúp agent nhớ chuyện đã xảy ra. Hệ thống file và tiến trình phải được khôi phục riêng.

Q: Trọng số sau lần cập nhật $k$ đã lưu, nhưng vị trí dữ liệu thì chưa. Gửi lại batch ấy có rủi ro gì?
A) Không có rủi ro nào
B) Tokenizer bị đổi
*C) Batch có thể được học hai lần ngoài ý muốn
D) Tự động đúng, vì vẫn là câu trả lời cũ
E: Trọng số đã chứa ảnh hưởng của batch, còn vị trí dữ liệu lại nói là chưa học. Hai thứ này phải được lưu cùng nhau trong một checkpoint.
[[/]]
