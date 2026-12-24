# Bài code chạy ngay trên trang

Mỗi bài trên các đường học có một bài code trong `curriculum_data/run_v5/<lesson-id>.py`. Người học điền chỗ trống, nhấn "Chạy thử", và trang nói bằng lời chỗ nào chưa đúng. Python chạy trong trình duyệt nhờ Pyodide, chỉ tải khi có người nhấn.

## Một file

Bài mẫu: [grpo.py](../curriculum_data/run_v5/grpo.py).

```text
#: 2.2 | 10 phút | Tên bài code
#
# Đề bài, viết như trong voice_v5. Dòng trống ("#") tách đoạn, "# - " là danh sách.
#% starter      khung có sẵn chỗ trống
#% solution     lời giải
#% checks       hai đến bốn hàm check_…
#% note         một hai câu hiện ra khi làm đúng, mỗi dòng bắt đầu bằng "# "
#% wrong | mảnh câu phải hiện ra
```

Dòng đầu ghi mã mục, thời gian làm và tên. Bài code hiện ở cuối mục ấy.

## Cách viết

- **Chọn đúng một ý cốt lõi của bài**, thứ mà ai tự viết được thì đã hiểu bài. Làm xong trong 5 đến 15 phút.
- **Chỉ dùng thư viện chuẩn và numpy.** Không đọc file, không gọi mạng, không cần torch. Chạy xong trong vài giây.
- **Khung có sẵn phải chạy được ngay**, chỉ là kết quả chưa đúng. Chỗ trống là `...`. Trên mỗi chỗ trống có chú thích nói phải làm gì, không nói luôn câu lệnh. Người học viết từ 3 đến 15 dòng.
- **Cuối khung có vài dòng `print`** để người học thấy kết quả của mình.
- **Tên hàm và biến** dễ đọc. Chú thích bằng tiếng Việt.
- **Lời giải** ngắn, viết theo cách rõ ràng nhất, không theo cách khôn khéo nhất.

## Kiểm tra

Mỗi hàm `check_…` có docstring làm tên hiện trên trang. Trang dừng ở kiểm tra đầu tiên chưa qua, nên hãy xếp từ dễ tới khó.

**Lời nhắn trong `assert` là phần quan trọng nhất.** Nó phải nhận ra lỗi và nói bằng lời: "Tổng xác suất là 1,2. Bạn quên chia cho tổng?" Trước phép so cuối cùng, hãy thử vài kết quả của những lỗi hay gặp và nói riêng cho từng lỗi. Lời nhắn chỉ ra chỗ nhầm, không đưa luôn đoạn code đúng.

Có sẵn hai hàm: `so(x)` viết số kiểu tiếng Việt (`0,75`), `gan(a, b, sai=1e-6)` so hai số hoặc hai danh sách.

Hàm trả về `...` hoặc `None` phải được nhận ra ở kiểm tra đầu tiên với lời nhắn dễ hiểu. Kiểm tra gọi hàm của người học với số khác với số trong khung, để không qua được bằng cách gõ thẳng đáp án.

**`#% wrong`** là bài làm sai thật sự hay gặp, ít nhất hai bài. Phần sau dấu `|` là một mảnh của lời nhắn phải hiện ra. Nhờ vậy ta biết lời nhắn đúng với lỗi.

## Kiểm lại

```bash
.venv/bin/python source_and_tests/ux_tool.py grpo
```

Lệnh này chạy lời giải, khung có sẵn và các bài làm sai bằng đúng bộ chấm của trang, rồi kiểm cả câu hỏi, bảng ký hiệu và phần đào sâu của bài.

## Trên trang

- Lần nhấn "Chạy thử" đầu tiên tải Pyodide 0.28.3 và numpy từ jsDelivr, mất khoảng 4 đến 6 giây trên mạng của máy viết khóa học. Những lần sau thường dưới một giây. Chưa đo trên mạng di động thật.
- Code chạy trong web worker, nút "Dừng" ngắt được vòng lặp vô tận.
- Lời giải mở sau một lần thử, hoặc khi nhấn "Cho tôi xem lời giải luôn". Bài làm được lưu trong trình duyệt.
- 385 trong 395 ví dụ code cũ của khóa cũng chạy được trên trang. Ví dụ chậm nhất mất khoảng 27 giây.

## Phần đào sâu

`curriculum_data/ux_v5/deep/<lesson-id>.txt` ghi mục nào được gập lại và một câu nói mục ấy dành cho ai. Đầu bài hiện số phút của phần lõi, phần đào sâu và phần code. Link tới một mục đang gập sẽ tự mở nó ra.
