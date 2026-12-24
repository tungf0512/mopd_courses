# Trải nghiệm đọc: địa chỉ, menu, tìm kiếm, câu hỏi

`source_and_tests/ux_v5.py` là stage cuối, áp sau `journey_v5.py`. Nó không đụng tới nội dung bài.

| File | Chứa gì |
|---|---|
| `ux_page_v5.js` | Các hàm của trang được viết lại, ghép đè theo tên hàm |
| `ux_v5.js` | Phần mới: địa chỉ, câu hỏi, tìm kiếm, bàn phím, in |
| `ux_v5.css` | Giao diện cho các phần trên |
| `study_v5.*` | Đường học, ôn mỗi ngày, trạm kiểm tra, thuật ngữ: [tài liệu riêng](STUDY_V5.md) |
| `curriculum_data/ux_v5/search_synonyms.txt` | Từ đồng nghĩa cho ô tìm kiếm |

Trong `ux_page_v5.js`, các hàm phải đứng sát nhau. Đặt ghi chú bên trong hàm hoặc ở đầu file.

## Địa chỉ

`#/grpo` mở bài, `#/grpo/2.1` mở đúng mục. Mã trong địa chỉ là `id` của bài, nên **đừng đổi `id`** khi sửa bài. Địa chỉ được ưu tiên hơn vị trí đã lưu. Nút `#` cạnh tên mục chép đường dẫn của mục đó.

## Ba mức của một bài

| Mức | Trăng | Khi nào |
|---|---|---|
| Đã học | Lưỡi liềm | Trả lời hết câu hỏi |
| Đã nắm | Nửa vầng | Đúng từ 80% số câu, tính cả lần làm lại |
| Còn nhớ | Trăng tròn | Nhớ lại được bài ở ba ngày khác nhau sau hôm học, mỗi ngày đúng từ 80%: làm lại cả bài, hoặc trả lời các thẻ của bài trong phần Ôn hôm nay. Xem [LEARN_V5.md](LEARN_V5.md) |

Câu trả lời lưu ở `quizScores[id].q`, cùng chỗ với tiến độ. Mỗi dòng là `[đúng lần đầu, đúng hiện tại, lựa chọn, số lần làm lại, thời điểm]`. Khóa của câu là mã băm từ câu hỏi và đáp án đúng. Sửa một trong hai thì câu đó trở lại trạng thái chưa trả lời, còn bài vẫn là "đã học".

Bài hoàn thành từ trước khi có phần này giữ mức "đã học" và vẫn góp trọn ánh sáng vào mặt trăng lớn.

## Thứ tự đáp án

Trang xáo đáp án, nên nhãn A–D trong file nguồn không phải nhãn người học thấy. Khi lời giải cần nhắc tới một lựa chọn, viết `‹B›`. Trang tự đổi sang chữ cái đang hiện. Tốt hơn nữa là nhắc lại ý của lựa chọn đó.

## Tìm kiếm

Bỏ dấu, không phân biệt hoa thường, tìm trong tên bài, tiêu đề mục, phần chữ và bảng thuật ngữ. Mỗi dòng trong `search_synonyms.txt` là một nhóm từ cùng nghĩa, cách nhau bằng dấu `=`.

## Bàn phím

`/` tìm kiếm, `1`–`4` chọn đáp án, `←` `→` đổi bài. Các phím này không chạy khi đang gõ chữ hoặc đang dùng hoạt cảnh, sân chơi và mô hình.

## Giao diện sáng, tối

Lần đầu theo cài đặt của máy. Khi người học tự đổi, lựa chọn được nhớ lại.

## Kiểm tra

```bash
.venv/bin/python -m pytest -q source_and_tests/test_ux_v5.py
```
