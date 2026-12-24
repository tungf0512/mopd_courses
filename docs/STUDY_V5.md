# Đường học, ôn mỗi ngày, trạm kiểm tra, thuật ngữ

Phần này nối tiếp [trải nghiệm đọc](UX_V5.md). Dữ liệu là file chữ trong `curriculum_data/ux_v5/`, `study_v5.py` đọc và kiểm tra khi build, `study_v5.js` và `study_v5.css` vẽ trang.

| File | Chứa gì |
|---|---|
| `paths.txt` | Bài nào bắt buộc phải học trước bài nào, và sáu đích |
| `placement.txt` | Bài chẩn đoán: mỗi nhóm hai câu, kèm các bài được bỏ qua |
| `checkpoints.txt` | Năm trạm kiểm tra |
| `terms.txt` | Thuật ngữ chạm để xem nghĩa |
| `symbols/<id>.txt` | Bảng "Ký hiệu trong bài này" |
| `source_and_tests/drills_v5.py` | 26 bài tính tay, mỗi bài bốn bộ số |

Mã bài hoặc mã mục sai thì build dừng lại và chỉ ra dòng sai.

## Ba trang mới

| Địa chỉ | Trang |
|---|---|
| `#/duong` | Chọn đích, làm bài chẩn đoán, xem cả đường |
| `#/on` | Ôn hôm nay |
| `#/tram`, `#/tram/grpo` | Danh sách trạm, một trạm |

`on`, `duong` và `tram` là tên dành riêng, đừng đặt `id` bài trùng với chúng.

## Đường học

Một dòng `B7: B1` nghĩa là không học B1 thì không hiểu được B7. Đây khác với `from` trong `journey_v5`, vốn chỉ kể mạch chuyện. Đường của một đích gồm các bài đích và mọi bài chúng cần, xếp theo thứ tự menu. Build dừng nếu một bài cần bài đứng sau nó trong menu.

Lựa chọn lưu ở `localStorage.mopd_path_v5` gồm đích, các bài bỏ qua và chế độ menu. Nút trước, sau, phím mũi tên, "Học tiếp" và lời kết bài đều đi theo đường. Bài ngoài đường vẫn mở được từ link, ô tìm kiếm và nút "Cả khóa".

Bài chẩn đoán chỉ hỏi những nhóm có bài nằm trên đường đã chọn. Phải đúng cả hai câu thì nhóm đó mới được đề nghị bỏ qua. Bài đích không bao giờ bị bỏ qua.

## Ôn mỗi ngày

- Trả lời hết câu hỏi của một bài thì ba câu được hẹn cho hôm sau: câu sai trước, rồi một bài tính nếu có, rồi câu khác.
- Trả lời đúng, câu quay lại sau 3, 7, 14, rồi 30 ngày. Trả lời sai, câu quay lại trong cùng lượt cho tới khi đúng, tối đa ba lần, rồi quay lại ngày hôm sau. Đúng nhưng nói là "Đoán thôi" thì câu giữ nguyên bậc.
- Mỗi ngày tối đa 10 câu, câu trễ nhất so với nhịp của nó đi trước. Hai câu liền nhau thường thuộc hai chương.
- Bài tính đổi số sau mỗi lần gặp.

Lịch nằm ở `quizScores[id].r`, mỗi thẻ là `[bậc, ngày đến hạn, số lần gặp]`, nên đi theo tài khoản cùng tiến độ. Số câu đã ôn trong ngày chỉ nằm trên máy. Ngày nào trả lời đúng ngay lần đầu từ 80% số thẻ của một bài thì ngày ấy được tính là một buổi nhớ lại của bài. Đủ ba buổi thì bài lên mức "còn nhớ" ([LEARN_V5.md](LEARN_V5.md)).

## Trạm kiểm tra

Mỗi trạm có bảy câu: năm câu viết riêng, trong đó có một câu sửa mã và một câu nối về chương trước, cùng hai bài tính. Mỗi câu sai dẫn tới đúng một mục, và quay lại trong phần ôn ngày hôm sau. Trạm không khóa bài nào. Đúng từ 80% mà chưa học các bài của trạm thì trang hỏi có muốn bỏ qua chúng không.

## Thuật ngữ và ký hiệu

Trang gạch chấm lần đầu một thuật ngữ xuất hiện trong bài, tối đa 12 từ mỗi bài, ưu tiên từ ít gặp. Từ do chính bài đó dạy thì không gạch. Dòng bắt đầu bằng `=` trong `terms.txt` mượn nghĩa của bảng thuật ngữ cũ.

Đừng thêm cách viết có nhiều nghĩa, như "bias" (thiên lệch hay hệ số tự do) hoặc "rank" (hạng ma trận hay số thứ tự tiến trình). Trang không biết nghĩa nào đang được dùng.

Bảng ký hiệu hiện có cho 64 bài nằm trên các đường học. Bài khác không có nút này.

## Kiểm tra

```bash
.venv/bin/python source_and_tests/ux_tool.py
```

```bash
.venv/bin/python -m pytest -q source_and_tests/test_study_v5.py
```
