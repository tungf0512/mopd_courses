# Bài mới, phần đào sâu và hoạt hình · 22/12/2026

## Có gì mới

- **14 bài mới** cho những chương còn mỏng: MC2, ST2, LM3, LM4, PE3, PO1, PO2, KD7, CS3, NE3, DS3, SY3, D6 và C2. Mỗi bài có ví dụ tính tay, một worksheet Python chạy được, 6 câu quiz, 3 câu Learning Studio và nguồn.
- **47 bài cũ được đào sâu** bằng một mục mới với số liệu cụ thể và một câu quiz.
- **91 hoạt cảnh** đặt vào 373 chỗ, phủ đủ 284 trang nội dung. Mỗi hoạt cảnh có câu hỏi đoán trước, chạy/dừng, lùi/tiến, kéo tới từng bước và ba mức tốc độ. Phần lớn có lựa chọn để so các trường hợp.
- **Quét tham số** trong mọi khối “Thử để hiểu” có thanh kéo: chọn một tham số, xem cả đường cong, rồi đưa giá trị vừa chọn về phần thí nghiệm.

Hoạt cảnh không tự chạy. Nếu hệ điều hành đặt giảm chuyển động, các bước hiện ngay mà không có chuyển động.

## Số đếm

286 mục điều hướng, 284 trang nội dung, 282 bài có quiz, 338 ví dụ Python nhúng, 28 GPU scripts, 217 lab độc lập, 298 khối tương tác. Bản máy đọc nằm ở `curriculum_data/enrichment_v5/inventory.json`.

## Sửa ở đâu

| Muốn sửa | File |
|---|---|
| Nội dung và metadata bài mới | `curriculum_data/enrichment_v5/lessons.md`, `lessons.json` |
| Mục đào sâu và câu quiz đi kèm | `expansions.md`, `expansion_quiz.json` trong cùng thư mục |
| Bài nào dùng hoạt cảnh nào | `curriculum_data/enrichment_v5/animations.txt` |
| Hoạt cảnh, bộ phát, quét tham số | `source_and_tests/animation_scenes_v5.js`, `.css` |
| Cách ghép vào trang | `source_and_tests/enrichment_v5.py` (stage cuối của builder) |

Thêm hoạt cảnh: viết `S.ten_canh = {t, q, a, ctl, make}` rồi gán ít nhất một bài trong `animations.txt`. `make(v)` trả `caps` (một chú thích cho mỗi bước) và `draw(s, k)`, trong đó `s(i)` là tiến độ 0–1 của bước `i`. Test sẽ báo nếu có giá trị không hữu hạn, chữ tràn khung hoặc bài thiếu hoạt cảnh.

## Đã kiểm tra

- Toàn bộ pytest, gồm KaTeX thật qua `--live-assets`; render 284 trang ở desktop 1366px và mobile 390px.
- Vẽ mọi hoạt cảnh với mọi lựa chọn ở mọi bước; quét mọi tham số số học của 66 mô hình.
- 14 worksheet và `labs/enrichment_v5/expansion_checks.py` khẳng định các số trong bài.

## Giới hạn

- Số liệu trong hoạt cảnh và ví dụ là dữ liệu nhỏ tự đặt để giải thích cơ chế, không phải kết quả đo trên mô hình thật.
- Chưa huấn luyện mô hình, chưa chạy GPU scripts, chưa thử với người học.
- Các paper được dẫn chưa được đọc lại toàn văn trong đợt này. Hãy đối chiếu nguồn trước khi trích dẫn trong nghiên cứu.

## Hai lỗi có sẵn đã sửa

- Hai công thức hỏng do mất dấu `\` ở MC1 và ST1.
- Ba lượt test dùng số câu quiz cũ (3 và 7). Test nay so với số câu đã đăng ký của bài.
