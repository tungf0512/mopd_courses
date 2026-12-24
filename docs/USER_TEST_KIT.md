# Bộ hướng dẫn cho năm người học thử

Mục đích là tìm chỗ người học bị vướng, trước khi mở rộng tiếp theo [bản đề xuất](LEARNING_EXPERIENCE_SUGGESTIONS.md). Mỗi người mất khoảng một giờ, cộng mười phút sau ba ngày.

## Mời ai

| Người | Bài học trong buổi |
|---|---|
| Hai người mới học về mô hình ngôn ngữ | Bài 1, Nền tảng post-training (`#/foundations`) |
| Hai kỹ sư đã dùng PyTorch | Bài 2, GRPO (`#/grpo`) |
| Một người đang nghiên cứu | Bài 2, GRPO (`#/grpo`) |

Mỗi người dùng máy của chính họ. Ít nhất hai người nên dùng điện thoại. Mở trang trong cửa sổ ẩn danh để tiến độ cũ không lẫn vào, trừ khi họ muốn giữ lại để học tiếp.

## Nói gì lúc mở đầu

> Mình đang thử trang học, không thử bạn. Chỗ nào bạn vướng là lỗi của trang. Nghĩ gì bạn cứ nói ra. Mình sẽ không giúp, trừ khi bạn muốn dừng.

Xin phép trước khi quay màn hình hoặc ghi âm. Trong phiếu chỉ ghi mã người (N1, N2, K1, K2, R1), không ghi tên.

## Bốn việc

1. **Tìm chỗ bắt đầu (5 phút).** "Bạn muốn hiểu GRPO. Hãy tìm chỗ bạn nên bắt đầu." Dừng khi họ nói đã tìm được. Ghi lại họ có chọn đích và làm bài chẩn đoán không, và có tin điểm bắt đầu mà trang đề nghị không.
2. **Học trọn một bài (35 phút).** Dùng bài trong bảng trên. "Học như khi ở một mình, nghĩ gì thì nói ra." Đừng nhắc tới các khối luyện thêm.
3. **Tìm lại một ý (5 phút).** "Có chỗ nào đó trong khóa nói về importance sampling. Hãy tìm nó."
4. **Ba ngày sau (10 phút).** Hỏi năm câu bên dưới qua tin nhắn hoặc điện thoại. Không báo trước trong buổi đầu, chỉ xin phép liên lạc lại.

Người ngồi cạnh chỉ hỏi hai câu: "Bạn đang nghĩ gì?" và "Bạn mong chuyện gì xảy ra?".

## Phiếu ghi

Chép bảng này cho từng người.

| | Ghi lại |
|---|---|
| Mã người, thiết bị | |
| Việc 1: bấm gì đầu tiên, tìm được sau bao lâu, chọn bài nào | |
| Việc 2: có mở "Trong bài này" không, có trả lời câu nhớ lại không | |
| Việc 2: dừng lâu ở mục nào, đọc lại mục nào | |
| Việc 2: bỏ qua khối nào | |
| Việc 2: số câu đúng, có bấm "Làm lại câu sai" không | |
| Việc 2: đọc dòng kết quả rồi hiểu "đã học" và "đã nắm" khác nhau ra sao | |
| Việc 3: dùng menu hay ô tìm kiếm, gõ chữ gì, bao lâu | |
| Câu nói đáng nhớ, chép nguyên văn | |
| Việc 4: đúng mấy câu trên năm | |

## Năm câu hỏi sau ba ngày

Để họ trả lời bằng lời, đừng đưa lựa chọn. Đúng ý là tính đúng.

### Bài 1

1. **Bạn hỏi mô hình cùng một câu hai lần và nhận hai câu trả lời khác nhau. Vì sao?**
   Mô hình đưa ra phân phối xác suất cho token kế tiếp, rồi token được bốc theo phân phối đó.
2. **Một base model nhận được câu hỏi nhưng lại viết tiếp thêm vài câu hỏi khác. Nó hỏng à?**
   Không. Nó đoán chữ nối tiếp giống văn bản đã đọc, và chưa được dạy cách trả lời như một trợ lý.
3. **Bạn có máy chấm tự động đúng hay sai, nhưng không có lời giải mẫu. SFT hay RLVR hợp hơn?**
   RLVR, vì nó chỉ cần cách chấm. SFT cần bài mẫu để bắt chước.
4. **Phân phối P có thể ra một kết quả, còn Q cho kết quả đó xác suất 0. KL từ P đến Q bằng bao nhiêu?**
   Vô hạn.
5. **Sau một đợt luyện toán, điểm toán tăng. Bạn cần làm gì trước khi nói mô hình tốt lên?**
   Đo cả các lĩnh vực khác trên cùng một bộ bài, trước và sau khi luyện.

### Bài 2

1. **PPO dùng critic để làm mốc so sánh. GRPO dùng gì thay vào đó?**
   Điểm trung bình của nhóm câu trả lời cho cùng một prompt.
2. **Một nhóm bốn câu có điểm 1, 0, 0, 0. Trừ trung bình xong, mỗi câu được bao nhiêu?**
   Câu đúng được 0,75. Ba câu còn lại được −0,25.
3. **Cả nhóm đều đúng. Phần học từ điểm thưởng nhận được gì từ nhóm này?**
   Không gì cả, vì không có câu nào hơn câu nào.
4. **Một câu trả lời đúng nhưng có một bước thừa. Khi chỉ chấm kết quả cuối, bước thừa được khen hay chê?**
   Được khen như các bước khác, vì cả câu dùng chung một hệ số.
5. **Advantage và tỉ số xác suất trả lời hai câu hỏi khác nhau nào?**
   Advantage cho biết câu này đáng khen hay chê. Tỉ số cho biết mô hình đã đổi xác suất của token bao nhiêu kể từ lúc lấy mẫu.

## Đọc kết quả thế nào

Năm người đủ để thấy chỗ vướng, chưa đủ để tính tỉ lệ. Hãy xếp việc cần sửa theo số người vướng:

- **Từ ba người vướng cùng một chỗ:** sửa trước khi làm đợt 2.
- **Hai người:** xem lại bản ghi, sửa nếu việc nhỏ.
- **Một người:** ghi lại và chờ thêm tín hiệu.

Ba kết quả nên làm bạn đổi thứ tự của đợt 2:

- Đa số trả lời sai từ ba câu trở lên sau ba ngày: làm phần ôn mỗi ngày (C2) trước tiên.
- Đa số không biết bắt đầu từ đâu ở việc 1: làm phần chọn đích (B1) trước tiên.
- Đa số chọn được đáp án trong trang nhưng không nói lại được bằng lời: viết lại câu hỏi (A1) trước tiên.

## Phản hồi từ người học ở xa

Cạnh mỗi mục có nút `?`. Nó mở sẵn một GitHub issue ghi mã bài, tên mục và đường dẫn. Người học tự viết thêm rồi tự gửi, và cần có tài khoản GitHub. Trang không tự gửi gì đi.
