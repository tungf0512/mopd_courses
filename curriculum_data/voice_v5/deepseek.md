@lesson deepseek | 9 | DeepSeek-V4: Mở rộng quy mô bằng hạ tầng
@sig frameworkmap.meaning.p.cards2.p.h3.p.fig.note.anim.conceptlab.h3.p.p.ul.p.fig.note.h3.p.p.h3.p.h3.p.h3.p.code.p.h3.p.h3.p.anim.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.h3.p.summary.reflist.quiz
@title
DeepSeek-V4: khi hạ tầng quyết định mô hình học được gì
@short
DeepSeek-V4
@lede
Máy hỏng giữa chừng, ta bỏ câu đang viết dở và sinh câu mới. Nghe vô hại, vậy mà dữ liệu huấn luyện đã lặng lẽ nghiêng về những câu ngắn. Ở quy mô của DeepSeek-V4, những chuyện hậu trường như thế quyết định mô hình học được gì.
@studio
- Một bạn mới vào nhóm hỏi: "Tính KL trên toàn bộ từ vựng thì phải lưu hết logit của teacher à?" Hãy trả lời bạn ấy bằng ví dụ 2 GiB, 64 MiB và 1 GiB trong bài, rồi chỉ ra một điều mà phép tính đó chưa nói tới.
- Gấp bài lại và tự suy: nếu mỗi câu $\tau$ được nhận với xác suất $a(\tau)$ thì các câu tới tay trainer tuân theo phân phối nào? Thử lại với hai độ dài 2 và 6, rồi với $a$ là hằng số.
- Giả sử bạn được đổi một thứ trong hệ thống này: cách gom teacher, độ chính xác số, hoặc cách phục hồi. Chọn một, dự đoán bằng con số điều gì sẽ thay đổi, và nghĩ ra phép thử có thể chứng minh bạn sai.
@body

[[0 frameworkmap]]
% khối giữ nguyên, không sửa
[[/]]

[[1 meaning]]
.why DeepSeek-V4 dùng rất nhiều teacher, tính KL trên toàn bộ từ vựng, chạy trên cụm máy có thể bị ngắt bất cứ lúc nào. Đọc trường hợp này, bạn sẽ thấy bộ nhớ, lịch chạy và cách phục hồi đều có thể thay đổi thứ mà mô hình thật sự được học.
.learn
- Hiểu vì sao tính đủ từ vựng không bắt buộc phải lưu đủ logit, và cái giá của việc dựng lại logit từ hidden state.
- Phân biệt chỗ nào dùng FP4, chỗ nào tính bằng FP8, chỗ nào giữ FP32, và chữ "lossless" áp dụng cho bước nào.
- Suy ra phân phối của các câu được nhận khi câu dở bị bỏ, và biết khi nào chúng nghiêng về câu ngắn.
- Tách bốn việc hay bị gọi chung là "phục hồi": nối tiếp phần đã viết, tái tạo đúng chuỗi ngẫu nhiên, giữ sandbox, và không lặp lại tác động ra bên ngoài.
.pre Chương 3 tới 6 về OPD và MOPD; KD2 về gradient của reverse KL, KD4 về chấm đúng token; S1 về đếm byte, S3 về kiểu số, S4 về chia mô hình ra nhiều GPU; KV3 về khi nào cache còn đúng, SD8 về chạy lại cho ra cùng kết quả; NE1 và NE2 về chi phí và lịch chạy.
.next DS1 đi sâu vào bộ nhớ khi tính đủ từ vựng, DS2 đi sâu vào phục hồi, DS3 về đưa trọng số sang máy sinh, rồi tới chương 10 về Kimi và MR9 về đánh giá.
[[/]]

Kế hoạch huấn luyện ở §5.1 của báo cáo nghe khá quen: fine-tune và chạy RL để có các chuyên gia theo từng lĩnh vực và từng mức nỗ lực suy luận, rồi dùng OPD nhiều teacher để gộp tất cả vào một student. Cái đáng học nằm ở chỗ khác. Khi quy mô đủ lớn, ý tưởng ấy vấp vào những câu hỏi rất đời thường: để teacher ở đâu, đọc từ đĩa mất bao lâu, máy hỏng thì sao. Ta sẽ đọc các lời giải của DeepSeek như một ví dụ cụ thể, còn chúng có hợp với hệ thống của bạn không thì phải tính lại.

[[3 cards2]]
.cards
- 1. KL trên toàn bộ từ vựng :: Tại mỗi tiền tố do student viết ra, §5.1.2 tính reverse KL qua mọi token trong từ vựng, thay vì chỉ qua token được rút. Nhờ vậy bớt được một tầng nhiễu. Các tiền tố thì vẫn được lấy mẫu, và logit cũng không nhất thiết phải lưu lâu dài.
- 2. Hơn 10 teacher trong kho :: Báo cáo nêu hơn 10 teacher và ba mức nỗ lực suy luận. Con số này là kích thước của kho. Nó chưa cho biết mỗi câu được chấm bởi teacher nào, cũng không có nghĩa câu nào cũng đi qua cả 10.
[[/]]

Báo cáo ghi V4-Pro có tổng cộng 1,6T tham số, mỗi lần chạy kích hoạt 49B, và hỗ trợ ngữ cảnh tới 1M token. Hãy cẩn thận khi biến những số này thành chi phí. 49B là số tham số tham gia tính toán, còn bộ nhớ vẫn phải chứa những phần khác. 1M là mức tối đa, còn rollout thường ngắn hơn nhiều. Muốn ước lượng cho đúng, bạn phải biết khối lượng việc thật và độ chính xác của từng thành phần.

## 9.1 | Hơn mười teacher khổng lồ thì để ở đâu?

Đây là câu hỏi đầu tiên của người làm hạ tầng, và báo cáo trả lời bằng bốn thiết kế. Trọng số teacher được cất ở bộ nhớ ngoài, cần tới mới nạp. Thay vì lưu toàn bộ logit, hệ thống lưu hidden state của tầng cuối, tức vector mà mạng tính ra ngay trước khi đổi thành điểm cho từng token. Phép đổi ấy là việc của prediction head, một ma trận riêng của mỗi teacher, nên các mẫu được gom theo teacher để khỏi nạp đi nạp lại nó. Cuối cùng, một kernel chuyên dụng tính KL trên toàn bộ từ vựng.

Báo cáo có dùng cụm từ "effectively unbounded", tạm hiểu là gần như không giới hạn về số teacher. Dung lượng đĩa và băng thông thì vẫn có hạn. Nếu muốn dựng lại hệ thống này, bạn còn phải tự làm rõ: đang dùng phiên bản teacher nào, hidden state được cắt ra ở đúng chỗ nào của mạng, và loss được chia trung bình ra sao.

[[7 fig]]
% id=dsinfra
[[/]]

:::note FP4 nằm ở đâu trong mô hình?
Theo §5.2.1, FP4 áp dụng cho trọng số expert của MoE và nhánh QK (query và key) của bộ indexer trong CSA, một thành phần của attention, chứ không phải cho mọi phép tính.

Với expert, lúc huấn luyện trọng số đi theo đường FP32 (bản chính), xuống FP4, rồi đổi sang FP8 để tính. Chiều ngược dùng STE (straight-through estimator), một mẹo để gradient đi qua được phép làm tròn, sẽ giải thích ở mục 9.12. Lúc suy luận và sinh rollout, hệ thống dùng thẳng dạng đã lượng tử hóa. Bước FP4 sang FP8 không mất gì khi thỏa điều kiện về thang và khoảng giá trị nêu trong báo cáo. Phần đã mất ở bước FP32 xuống FP4 thì không lấy lại được.
:::

[[9 anim]]
% scene=wal id=anim-deepseek-1
.lens Tắt nhật ký rồi chạy lại từ đầu. Để ý các bước 4, 5, 6 sau khi máy hỏng: có nhật ký thì chúng được làm lại y như cũ, không có thì dữ liệu đã khác.
[[/]]

[[10 conceptlab]]
% model=kv id=deepseek-lab-1
.lens Kéo dài ngữ cảnh, đổi số đầu KV và số byte mỗi phần tử. Con số hiện ra chỉ là riêng khối K và V, nên hãy tự hỏi trên GPU còn những gì khác phải nằm cạnh nó.
[[/]]

## 9.2 | Máy bị ngắt khi câu đang viết dở

Trên một cụm máy dùng chung, việc của bạn có thể bị nhường chỗ hoặc phần cứng hỏng bất cứ lúc nào. Khi đó có những câu trả lời mới viết được nửa chừng. Hệ thống phải chọn: viết tiếp, dựng lại trạng thái rồi viết tiếp, hay bỏ đi sinh câu mới. Chọn cách nào cũng phải ghi lại câu nào được nhận, hạn chót ra sao, phiên bản policy nào đã viết.

SFT cũng có chuyện tương tự: sau sự cố, trọng số và vị trí đọc dữ liệu phải khớp nhau, nếu không vài batch sẽ bị học lại hoặc bỏ sót.

Cách thứ ba nghe đơn giản nhất: bỏ đi làm lại. Sinh lại bằng số ngẫu nhiên mới tự nó không có gì sai. Vấn đề nằm ở chỗ **câu nào sống sót để được nhận**. Ta đi từng bước:

- Nếu máy có thể bị ngắt bất cứ lúc nào trong khi chạy, câu dài dễ gặp sự cố hơn câu ngắn. Đây là một giả định, cần kiểm lại bằng thời gian chạy thật.
- Gọi $P(\tau)$ là phân phối gốc của các câu và $a(\tau)$ là xác suất câu $\tau$ được nhận. Khi các lần thử độc lập với nhau, câu được nhận tuân theo phân phối tỉ lệ với $P(\tau)a(\tau)$. Nếu $a$ giống nhau cho mọi câu thì phân phối không đổi.
- Giữ nguyên yêu cầu cũ và viết tiếp cho tới khi xong là một chuyện khác hẳn, vì không câu nào bị loại. Dù vậy, nếu có hạn chót hoặc giới hạn số lần thử, ta vẫn có thể thiếu một số câu.

DeepSeek chọn hướng viết tiếp. §5.2.3 mô tả một WAL (write-ahead log, nhật ký ghi trước) chi tiết tới từng token: khi bị ngắt, hệ thống lưu KV cache; nếu cache mất, nó chạy lại phần token đã ghi để dựng lại trạng thái. Nhật ký giữ được phần đã viết. Muốn viết tiếp cho đúng, ta còn cần đúng mô hình, đúng trạng thái bộ giải mã, và số token trong nhật ký phải khớp với số token trong bản lưu cache.

[[16 fig]]
% id=wal
[[/]]

:::note Với agent, còn cả thế giới bên ngoài
Agent chạy lệnh trong sandbox, nên giữ được văn bản thôi thì chưa đủ. §5.2.5 mô tả DSec giữ nguyên sandbox khi tác vụ huấn luyện bị ngắt, rồi phát lại kết quả các lệnh đã lưu để agent bắt kịp mà không chạy lại lệnh. Đó là trường hợp sandbox vẫn còn, khác với dựng lại một sandbox đã mất.
:::

## 9.3 | Chỉ mang theo thứ cần để xếp lịch

Mục 9.1 nói các mẫu được gom theo teacher. Muốn xáo trộn, gom và chia hàng triệu mẫu như vậy, hệ thống không cần đọc hết nội dung từng mẫu. Để xếp lịch, chỉ cần vài thông tin nhẹ: ID, độ dài, teacher phụ trách và vị trí trong file. Phần nặng, tức dữ liệu theo từng token, chỉ được tải khi tới lượt chấm hoặc huấn luyện. Vì hai phần đi riêng, mỗi bản ghi nhẹ cần có phiên bản và cách kiểm tra toàn vẹn, kẻo sau khi xáo trộn ta ghép nhầm nội dung của mẫu này với nhãn của mẫu kia. Khi gom nhiều mẫu vào một hàng, mặt nạ, vị trí và mẫu số của loss cũng phải được giữ đúng.

§5.2.4 mô tả đúng cách làm ấy: nạp thông tin nhẹ của cả tập rollout để lập kế hoạch chung, dùng bộ nhớ chia sẻ để tải phần nặng, rồi giải phóng theo từng mini-batch đã dùng xong. Bộ nhớ chia sẻ giúp các tiến trình trên cùng một máy khỏi giữ nhiều bản sao, nhưng chỉ được giải phóng khi mọi bên đã dùng xong. Tải trước nhiều batch thì GPU ít phải chờ, đổi lại tốn bộ nhớ hơn.

## 9.4 | Tính đủ từ vựng mà không lưu đủ logit

Tính đủ và lưu đủ rất dễ bị coi là một việc. Báo cáo chọn tính KL trên toàn bộ từ vựng vì thấy huấn luyện ổn định hơn và ít nhiễu hơn trong thiết lập của họ. Để làm vậy, tại mỗi vị trí ta cần logit của mọi token, nhưng chỉ cần trong chốc lát, lúc đang cộng. Lưu sẵn cả bảng logit cho mọi vị trí là việc khác, và rất tốn. DeepSeek lưu hidden state tầng cuối của teacher, tới lúc cần mới nhân với đúng prediction head để dựng lại logit. DS1 chỉ cách cộng theo từng mảnh mà vẫn ra tổng chính xác, và tính riêng từng khoản bộ nhớ.

## 9.5 | Hỏi "độ chính xác bao nhiêu" thì phải hỏi của cái gì

Nghe câu "mô hình chạy FP4", bạn nên hỏi lại ngay: phần nào, và ở giai đoạn nào? Bản trọng số chính, trọng số expert đã lượng tử hóa, kiểu số dùng khi nhân và cộng dồn, nhánh indexer: mỗi thứ có thể một kiểu. Trong báo cáo, teacher và mô hình tham chiếu cũng được huấn luyện với lượng tử hóa, tức làm tròn trọng số về kiểu số ít bit hơn. Dù vậy, hai engine cùng nhắm tới một hàm vẫn cần được đo xem có cho ra con số giống nhau không. Mục 9.12 sẽ đi theo một trọng số qua từng lần đổi định dạng.

## 9.6 | Bỏ câu dở lệch bao nhiêu? Thử tính

Ở mục 9.2 ta đã nói câu dài khó sống sót hơn nên dữ liệu nghiêng về câu ngắn. Nói vậy vẫn còn mơ hồ, nên ta lấy một ví dụ nhỏ tới mức tính tay được. Một nửa số câu dài 2, một nửa dài 6. Cứ mỗi bước token, máy sống sót với xác suất $4/5$. Câu nào bị ngắt thì bỏ, sinh câu khác. Bạn thử đoán xem trong các câu được nhận, câu ngắn chiếm bao nhiêu phần trăm.

[[27 code]]
.title Đếm chính xác độ lệch về câu ngắn
.prompt Hai độ dài 2 và 6, mỗi loại chiếm $1/2$. Mỗi bước token sống sót với xác suất $4/5$, câu bị ngắt thì bỏ và sinh lại. Hãy tính tỉ lệ mỗi loại trong các câu được nhận và độ dài trung bình mới. Sau đó giả sử mọi câu đều được nhận với cùng một xác suất rồi tính lại.
.explain Chương trình dùng phân số nên kết quả là chính xác, không phải mô phỏng. Câu ngắn chiếm khoảng $0{,}7094$ thay vì $0{,}5$, và độ dài trung bình tụt từ $4$ xuống khoảng $3{,}1623$. Khi mọi câu có cùng xác suất được nhận là $1/3$, tỉ lệ trở về đúng $1/2$ mỗi loại. Đây là ví dụ tự đặt, chưa nói gì về mức lệch trong hệ thống của DeepSeek.
[[/]]

Cách tránh độ lệch này là đừng bỏ câu nào: viết tiếp từ phần đã ghi, theo đúng phân phối có điều kiện của mô hình. Ta cũng đỡ phải sinh lại từ đầu. Viết tiếp như vậy cho kết quả đúng về mặt phân phối, nhưng chuỗi token ra sau đó có thể khác chuỗi mà máy định viết trước khi hỏng. Theo báo cáo, muốn ra y hệt thì phải khôi phục cả trạng thái của bộ sinh số ngẫu nhiên, và phép suy luận không được đổi kết quả theo cách gom batch. DS2 sẽ xem kỹ từng thời điểm mà máy có thể hỏng.

## 9.7 | Phát lại nhật ký có dựng lại được thế giới không?

Với một agent, nhật ký ghi đủ lệnh và kết quả theo thứ tự rất có ích: ta biết chuyện gì đã xảy ra, và nếu sandbox còn nguyên thì agent chỉ việc đọc lại để bắt kịp. Nhưng nhật ký là văn bản. Nếu sandbox đã mất, đọc lại dòng "đã tạo file" không làm file ấy xuất hiện. Nếu lệnh đã gửi email hay cộng tiền mà kết quả chưa kịp ghi, chạy lại lệnh có thể làm việc đó hai lần. DS2 đi qua các cách xử lý, từ gắn mã riêng cho mỗi hành động tới phục hồi phía trainer. Báo cáo chỉ mô tả ở mức tổng quan, nên đừng mặc định những thứ đó đã có sẵn.

Tới đây bạn đã có bức tranh chung. Các mục còn lại quay lại từng mảnh và đi chậm hơn, bắt đầu từ chính công thức loss.

## 9.8 | Đọc Eq. 29: một tổng có trọng số, và những gì nó chưa nói

Báo cáo viết mục tiêu dưới dạng sơ lược $L=\sum_i w_i\,\mathrm{KL}(\pi_{\text{student}}\,\|\,\pi_{\text{expert}_i})$. Trọng số $w_i$ phản ánh tầm quan trọng của từng expert, và phần lời nói student học từ chuyên gia hợp với ngữ cảnh. Nhìn dấu tổng, ta dễ tưởng mỗi câu được mọi teacher cùng chấm. Công thức chưa nói vậy. Nó cũng chưa cho biết $w_i$ bằng bao nhiêu hay dữ liệu được trộn theo tỉ lệ nào.

Hai cách hiểu dẫn tới hai bài toán khác nhau. Nếu nhiều teacher cùng chấm một tiền tố, ta đang trộn các teacher, và phần đại số ở [KD3](lesson:kd-mixtures) áp dụng được khi các giả định của nó thỏa. Nếu mỗi nhóm prompt đi tới một teacher riêng, ta đang chia việc theo lĩnh vực, và tổng kia chỉ là cộng loss của các nhóm. Việc xếp lịch gom mẫu theo teacher chỉ đổi thứ tự cộng, nó không biến cách thứ hai thành cách thứ nhất.

Muốn biết chính xác mô hình đang tối ưu cái gì, bạn cần ghi đủ: prompt nào đi với teacher nào, teacher nhìn thấy gì, vị trí nào được tính, chia trung bình theo câu, theo token hay theo lĩnh vực, và trọng số thay đổi ra sao theo thời gian.

[[33 anim]]
% scene=gantt id=anim-deepseek-2
.lens So hai lịch: chờ nhau và chạy gối đầu. Tổng công việc như nhau, chỉ có thời gian ngồi chờ là khác, và cái giá là dữ liệu do trọng số cũ sinh ra.
[[/]]

## 9.9 | Nhiễu nào mất đi, nhiễu nào ở lại?

Cố định một tiền tố $s$. Reverse KL tại đó là $\sum_v p(v\mid s)\log\frac{p(v\mid s)}{q(v\mid s)}$, với $p$ là student và $q$ là teacher. Nếu chỉ rút một token rồi tính log-tỉ số của nó, mỗi lần rút cho một con số khác nhau, và đó là nhiễu do lấy mẫu hành động. Cộng qua mọi $v$ thì nhiễu này biến mất.

Nhiễu còn lại ở tầng ngoài. Prompt được lấy mẫu, tiền tố $s$ cũng được lấy mẫu. Hơn nữa, khi student thay đổi, nó sẽ đi tới những tiền tố khác, và đạo hàm tính tại một $s$ cố định không thấy điều đó. Vì vậy khi ai đó nói "KL chính xác", hãy hiểu là chính xác theo chiều từ vựng, với độ chính xác số đang dùng. [KD2](lesson:kd-estimators) suy phần đạo hàm, còn [DS1](lesson:ds-full-vocab) chỉ cách cộng đủ mà tốn ít bộ nhớ.

Bớt nhiễu là điều tốt, nhưng nó không sửa được teacher sai. Còn nếu lấy top-k rồi chuẩn hóa lại, ta đã đổi sang một mục tiêu khác chứ không còn là KL trên toàn từ vựng.

## 9.10 | Hidden state chỉ có nghĩa khi đi với đúng head

Lưu hidden state $h$ rồi dựng lại logit bằng $z=hW+b$ là một ý gọn gàng. Nó đúng với điều kiện $h$ là đầu vào thật của head, còn $W$, $b$ thuộc đúng checkpoint đó và cùng thứ tự từ vựng. Lớp chuẩn hóa cuối, adapter, các hệ số thang, kiểu số và cách chia tensor giữa các GPU đều phải khớp. Ghép hidden state của teacher A với head của teacher B thì phép nhân vẫn chạy, kích thước vẫn đẹp, chỉ có xác suất là sai. Hai teacher chung tokenizer cũng chưa đủ để dùng lẫn cache của nhau. Vì vậy mỗi dòng trong cache cần ghi rõ teacher nào, phiên bản nào, tiền tố nào.

Tiết kiệm được bao nhiêu? Lấy 8.192 vị trí, hidden 4.096 chiều, từ vựng 131.072 token, 2 byte mỗi số. Bảng logit nặng 2 GiB, hidden state chỉ 64 MiB, nhỏ hơn 32 lần. Riêng head nặng 1 GiB. Đừng vội nói bộ nhớ đỉnh giảm 32 lần, vì head, activation của student, vùng đệm cho chiều ngược và các lần truyền dữ liệu vẫn còn đó.

[DS1](lesson:ds-full-vocab) sẽ suy công thức cộng theo mảnh và xem mỗi tensor phải sống bao lâu. Báo cáo không công bố trọn kernel và chiều ngược ở phần này, nên các chi tiết ấy là lời giải thích riêng của khóa học.

## 9.11 | Gom theo teacher có làm đổi bài học không?

Giả sử sáu mẫu cần lần lượt các teacher A, B, A, C, B, C, và GPU chỉ giữ được một head mỗi lúc, ban đầu chưa có gì. Chạy đúng thứ tự thì phải nạp 6 lần. Gom lại thành A, A, B, B, C, C thì chỉ nạp 3 lần.

Kết quả học có đổi không? Nếu trong cùng một lần cập nhật ta chỉ đổi thứ tự cộng, giữ nguyên trọng số, đích, mặt nạ và mẫu số chung, thì tổng về mặt toán học không đổi. Số dấu phẩy động có thể lệch vài bit cuối. Nhưng nếu bạn cập nhật ngay sau mỗi nhóm teacher, hoặc đổi tỉ lệ lấy mẫu, thì đó đã là một công thức huấn luyện khác. Tệ hơn, nếu quên đảo lại thứ tự trước khi ghép nhãn, dữ liệu sẽ bị ghép nhầm mà không có lỗi nào hiện ra.

Báo cáo còn mô tả việc nạp và cất trọng số chạy ngầm để che thời gian đọc đĩa. Che được bao nhiêu thì tùy băng thông, độ sâu hàng đợi, số lần dùng lại head và chuỗi việc dài nhất phải đi qua. [NE2](lesson:ne-scheduling) phân biệt tổng công việc với thời gian hoàn thành, còn [OP3](lesson:opt-training-step) phân biệt microbatch với một lần cập nhật thật.

## 9.12 | Huấn luyện để quen với FP4

Vì sao phải đi vòng FP32, FP4 rồi FP8? Khi triển khai, expert chạy bằng FP4 cho nhẹ. Nếu lúc huấn luyện mô hình không hề biết chuyện đó, trọng số tốt ở FP32 có thể kém đi sau khi làm tròn. QAT (huấn luyện có tính đến lượng tử hóa) cho mô hình nếm trước sai số ấy: lấy bản chính FP32, làm tròn xuống FP4, đổi sang FP8 để tính loss, rồi cập nhật ngược về bản FP32. Đó là đường đi mà §5.2.1 mô tả cho trọng số expert. FP4 còn được dùng ở nhánh QK của indexer trong CSA, các phần khác có độ chính xác riêng.

Có hai chỗ hay bị hiểu nhầm. Thứ nhất, "lossless" nói về bước FP4 sang FP8: mọi giá trị FP4 đều viết được chính xác bằng FP8, với điều kiện về hệ số thang mà báo cáo nêu. Sai số lúc làm tròn từ FP32 thì đã xảy ra rồi.

Thứ hai, phép làm tròn là hàm bậc thang, đạo hàm bằng 0 hầu khắp nơi, nên STE cho gradient đi xuyên qua như thể bước làm tròn không tồn tại. Cách này có ích trong thực hành, nhưng nó là gradient thay thế.

:::slow Đạo hàm bằng 0 thì hỏng chỗ nào?
Làm tròn tới số nguyên cho dễ thấy. Bản chính $w=1{,}3$ được dùng như số 1. Giả sử loss muốn trọng số lớn hơn. Nhích $w$ lên $1{,}4$ thì số được dùng vẫn là 1, loss không đổi, nên đạo hàm thật bằng 0 và optimizer không biết phải đi đâu. STE bảo nó cứ coi như số được dùng tăng đúng bằng $w$. Nhờ vậy $w$ nhích dần $1{,}3$, $1{,}4$, rồi qua $1{,}5$, và lúc ấy số được dùng mới nhảy sang 2.
:::

Còn một lưu ý cho RL: log-xác suất của policy sinh dữ liệu phải lấy từ chính engine đã sinh ra token. Hai kernel khác nhau, dù cùng nhắm một hàm lượng tử hóa, vẫn có thể lệch nhau. [S3](lesson:sys-precision), [TM3](lesson:tm-system-audit) và [SD8](lesson:sd-protocol) giúp bạn kiểm tra riêng từng chuyện: mất độ chính xác, lệch giữa các engine, và khả năng chạy lại ra cùng kết quả.

## 9.13 | Vì sao phân phối lại nghiêng đúng như thế?

Ở mục 9.6 bạn đã thấy con số, giờ ta xem nó từ đâu ra. Một câu $\tau$ tới tay trainer khi hai việc cùng xảy ra: nó được sinh ra, với xác suất $P(\tau)$, và nó được nhận, với xác suất $a(\tau)$. Lần thử nào hỏng thì bỏ và thử lại độc lập. Vậy tỉ lệ của $\tau$ trong các câu được nhận là $P(\tau)a(\tau)$ chia cho xác suất được nhận nói chung:

$$P_{\text{nhận}}(\tau)=\frac{P(\tau)\,a(\tau)}{\mathbb E_{P}[a]}$$

Với câu dài 2, $a=0{,}8^2=0{,}64$. Với câu dài 6, $a=0{,}8^6\approx0{,}262$. Hai loại xuất phát ngang nhau, nên câu ngắn chiếm $0{,}64/(0{,}64+0{,}262)\approx0{,}7094$. Độ dài trung bình là $2\times0{,}7094+6\times0{,}2906\approx3{,}1623$, thay vì $4$.

Công thức cũng cho thấy khi nào không có chuyện gì: nếu $a$ là hằng số, nó triệt tiêu ở tử và mẫu. Vì thế không phải cứ sinh lại từ đầu là sai. Độ lệch chỉ xuất hiện khi khả năng sống sót phụ thuộc vào chính câu trả lời. [DS2](lesson:ds-recovery) bàn tiếp về hạn chót, giới hạn số lần thử, và những gì WAL cần có thêm.

:::far Rejection sampling mà không ai chọn luật
Bạn đã gặp công thức này ở [MC2](lesson:mc-hard-targets): bốc từ một phân phối, giữ mỗi mẫu với một xác suất, thì những mẫu còn lại tuân theo tích của hai thứ ấy sau khi chuẩn hóa. Ở MC2, ta chọn xác suất giữ một cách có chủ đích, để phần còn lại đúng bằng phân phối mình muốn. Ở đây thời điểm máy hỏng quyết định thay ta, nên phần còn lại là một phân phối không ai định nhắm tới.
:::

## 9.14 | Ba mức của chữ "phục hồi"

Tránh bỏ câu dở nghĩa là phải viết tiếp được, và "viết tiếp" có nhiều mức. Khi ai đó nói hệ thống của họ phục hồi được, hãy hỏi họ phục hồi tới mức nào.

Mức thứ nhất là **giữ phần đã viết**: các token đã ghi vào WAL không mất. Mức thứ hai là **viết tiếp đúng phân phối**: rút các token sau từ đúng xác suất có điều kiện, bằng số ngẫu nhiên mới cũng được. Mức thứ ba là **ra y hệt chuỗi cũ**: cần thêm bộ đếm số ngẫu nhiên, trạng thái bộ giải mã, phiên bản mô hình được ghim cố định, và phép tính không đổi theo cách gom batch.

Nếu policy được cập nhật giữa chừng, hãy ghi phiên bản và log-xác suất theo từng đoạn. Đừng lấy mô hình mới nhất chấm lại toàn bộ câu rồi coi đó là log-xác suất lúc sinh.

Với agent, cộng thêm hai câu hỏi ở mục 9.7: sandbox còn hay mất, và lệnh cuối đã có tác dụng hay chưa. DSec trả lời câu đầu bằng cách giữ sandbox lại. [DS2](lesson:ds-recovery) đi qua từng tình huống: nhật ký và cache lệch số token, lệnh công cụ không rõ đã chạy chưa, và batch không rõ đã học chưa.

## 9.15 | Làm sao đo hạ tầng cho sòng phẳng?

Bạn vừa thay cách gom teacher và thấy mọi thứ nhanh hơn. Nhanh hơn nhờ đâu, và mô hình có học khác đi không? Hai câu hỏi ấy cần hai thí nghiệm.

Trước hết, phát lại một khối lượng việc cố định để so bộ nhớ, lượng dữ liệu truyền, độ chính xác khi dựng lại logit và các điều kiện phục hồi. Sau đó, nếu muốn biết ảnh hưởng lên việc học, hãy chạy trọn vòng on-policy như một phép so sánh riêng. Trong cả hai, giữ nguyên phiên bản teacher, phiên bản prompt, đích huấn luyện và ngân sách.

Nhật ký nên có: số câu sinh ra, số câu được nhận, số câu giữ lại, việc chưa xong, số lần thử lại, ID trùng và số lần cập nhật thành công. Hãy báo cáo cả khi không có sự cố lẫn khi cố tình gây sự cố, và đừng gộp hai loại thời gian ấy thành một con số tăng tốc duy nhất. [NE1](lesson:ne-efficiency) giúp nối chi phí với chất lượng, còn [MR9](lesson:mr9) giúp bạn ghi rõ độ bất định khi đi từ ví dụ tính tay sang số đo thật.

[[48 summary]]
.items
- Tính KL trên toàn bộ từ vựng làm mất nhiễu do rút token. Nhiễu do lấy mẫu tiền tố, cũng như sai sót của teacher, vẫn còn.
- Lưu hidden state, nạp teacher khi cần và gom mẫu theo teacher giúp tiết kiệm bộ nhớ và thời gian đọc, miễn là đúng phiên bản và chỉ đổi thứ tự cộng trong cùng một lần cập nhật.
- FP4 chỉ áp dụng cho một số thành phần. Bước FP4 sang FP8 không mất gì, còn sai số từ FP32 xuống FP4 thì vẫn ở lại.
- Bỏ câu dở rồi sinh lại làm dữ liệu nghiêng về những câu dễ sống sót. Nếu mọi câu có cùng xác suất được nhận thì không lệch.
- DS1 tính bộ nhớ và cách cộng theo mảnh. DS2 nối phần đã viết, số ngẫu nhiên, tác động của công cụ và việc trainer đã học batch nào.
[[/]]

[[49 reflist]]
% khối giữ nguyên, không sửa
[[/]]

[[50 quiz]]
.qs
Q: Câu bị ngắt thì bỏ và sinh lại độc lập. Mỗi câu $\tau$ được nhận với xác suất $a(\tau)$. Các câu được nhận tuân theo phân phối nào?
A) Vẫn là $P(\tau)$, vì mỗi lần đều sinh lại từ mô hình cũ
*B) Tỉ lệ với $P(\tau)a(\tau)$, sau khi chuẩn hóa
C) Phân phối đều trên mọi câu
D) Tùy vào seed đã dùng
E: Một câu phải vừa được sinh ra vừa được nhận. Khi $a$ là hằng số thì phân phối không đổi, còn khi $a$ giảm theo độ dài thì dữ liệu nghiêng về câu ngắn.

Q: Báo cáo nói đổi FP4 sang FP8 là lossless. Vậy bước FP32 xuống FP4 có lossless không?
A) Có, vì cuối cùng ta tính bằng FP8
B) Có, nếu dùng cùng seed
*C) Không, đổi sang FP8 không lấy lại được phần đã làm tròn
D) Có, với mọi hệ số thang
E: FP8 đủ chỗ để viết chính xác mọi giá trị FP4, với điều kiện về thang và khoảng giá trị. Nhưng phần lẻ của FP32 đã mất từ lần làm tròn trước đó.

Q: Bạn lưu hidden state của teacher và muốn dựng lại logit. Cần gì để kết quả đúng?
A) Chỉ cần kích thước tensor khớp nhau
B) Một head bất kỳ có cùng cỡ từ vựng
C) Tên lĩnh vực của teacher
*D) Đúng điểm cắt trong mạng, đúng head cùng phiên bản và cách tính
E: Lớp chuẩn hóa cuối, adapter, thứ tự từ vựng, kiểu số hay hệ số thang sai đi một thứ là logit sai, trong khi kích thước vẫn khớp.

Q: Một công cụ đã cộng 1 vào bộ đếm nhưng câu trả lời bị mất. Agent chạy lại lệnh, chỉ dựa vào nhật ký token. Có an toàn không?
*A) Chưa, phải có cách nhận ra hành động ấy đã được thực hiện
B) Có, vì token đã được ghi đủ
C) Có, miễn là lưu cả prompt
D) Có, nếu đổi seed trước khi thử lại
E: Nhật ký phía agent không biết phía bên kia đã cộng hay chưa. Cần gắn mã cho hành động và để phía nhận kiểm tra mã đó, hoặc đối chiếu lại trạng thái thật.

Q: Cộng KL qua toàn bộ từ vựng tại một tiền tố loại bỏ trực tiếp nguồn ngẫu nhiên nào?
A) Mọi nguồn ngẫu nhiên trong huấn luyện
*B) Việc rút token tại chính tiền tố đó
C) Việc chọn prompt
D) Sai sót của teacher
E: Ta đã tính kỳ vọng theo token thay vì ước lượng bằng một mẫu. Prompt và tiền tố vẫn được lấy mẫu như trước.
[[/]]
