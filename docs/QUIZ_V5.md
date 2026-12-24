# Viết câu hỏi và bảng ký hiệu

Áp dụng cho các bài nằm trên một đường học ở `curriculum_data/ux_v5/paths.txt`. Quiz là chỗ duy nhất trên trang cho người học biết mình đúng hay sai, nên một câu đoán được sẽ báo "bạn hiểu rồi" cho người chưa hiểu.

## Một câu hỏi

```text
Q: Vì sao GRPO không cần critic?
*A) Điểm trung bình của nhóm đã làm mốc so sánh
B) Phép cắt đã giữ cho phương sai đủ nhỏ
C) Bộ chấm tự động cho điểm ở từng token
D) Mô hình tham chiếu đóng luôn vai critic
>B) Phép cắt giới hạn bước đi của policy. Nó không cho biết câu nào tốt hơn mức thường.
>C) Bộ chấm cho một điểm cho cả câu. Dù chấm từng token, bạn vẫn cần một mốc để so.
>D) Mô hình tham chiếu chỉ dùng để tính KL, nó không đoán điểm của câu nào cả.
E: Critic có một việc: cho biết "mức thường" là bao nhiêu. GRPO lấy mức đó từ các câu trả lời cho cùng một prompt.
S: 2.2
```

- **Bốn lựa chọn dài gần bằng nhau.** Trong một bài, đáp án đúng chỉ được dài nhất ở tối đa một phần ba số câu, và không phải lúc nào cũng ngắn nhất. Lý do, điều kiện và ngoại lệ thuộc về lời giải, không thuộc về đáp án đúng.
- **Đáp án sai là điều người học thật sự hay nhầm:** đúng cho phương pháp khác, đảo dấu, đảo chiều, quên một bước, lẫn hai khái niệm gần nhau. Không dùng câu vô lý, câu có "luôn luôn", "không bao giờ" để lộ là sai.
- **Chỉ một đáp án đúng**, kể cả khi người đọc khó tính. Đáp án sai phải sai trong đúng tình huống của câu hỏi.
- **Với phép tính,** mỗi đáp án sai là kết quả của một lỗi cụ thể.
- **Lời giải** nói vì sao đúng, rồi chỉ ra lỗi nằm sau đáp án sai dễ chọn nhất. Hai đến bốn câu ngắn. Muốn nhắc một lựa chọn thì nhắc lại ý của nó, hoặc viết `‹B›` vì trang xáo thứ tự.
- **`>B)`** trả lời riêng người vừa chọn nhầm B. Một hoặc hai câu ngắn, nói thẳng với người học: họ đã nhầm ở bước nào, và điều gì cho thấy bước ấy sai. Có phép tính thì gọi tên lỗi: "Bạn đã chia theo số token. Đề hỏi trung bình theo câu." Đừng viết "Sai", đừng chép lại lựa chọn, đừng lặp nguyên lời giải `E:`. Đủ ba dòng cho ba đáp án sai, mỗi dòng 25 đến 230 ký tự.
- **`S:`** là mã mục dạy ý đó. Trả lời sai, người học được dẫn về đúng mục này.
- Số câu, số lựa chọn và vị trí dấu `*` giữ như cũ.

## Bảng ký hiệu

`curriculum_data/ux_v5/symbols/<lesson-id>.txt`, mỗi dòng một ký hiệu:

```text
$\hat A_{i,t}$ :: Hệ số khen hay chê cho token $t$ của câu $i$: dương thì tăng xác suất, âm thì giảm :: 2.2
```

Gồm ký hiệu, nghĩa **trong bài này**, và mục giải thích nó. Từ 4 đến 14 dòng, xếp theo thứ tự xuất hiện. Ưu tiên ký hiệu dễ quên hoặc đổi nghĩa giữa các chương (như $\beta$, $\rho$, $A$).

## Phần lõi và phần đào sâu

`curriculum_data/ux_v5/deep/<lesson-id>.txt` ghi các mục đào sâu, mỗi dòng một mục:

```text
2.6 :: Dành cho bạn muốn chấm từng bước, thay vì chỉ chấm đáp án cuối.
```

- Mục không có trong file là phần lõi. Trang gập các mục đào sâu lại, kèm câu bạn viết.
- **Phần lõi đọc xong trong 15 phút** (2.400 tiếng) và đủ để học bài kế tiếp. Đọc riêng phần lõi từ đầu tới cuối phải liền mạch, không nhắc tới thứ chỉ có trong mục đã gập.
- Mục có câu hỏi trong quiz thuộc phần lõi. Nếu phần lõi vì thế mà quá dài, một câu hỏi được nằm ở mục đào sâu.
- Thường là đào sâu: chứng minh đầy đủ, biến thể, chi tiết của một thư viện, lịch sử, tranh luận, danh sách đọc thêm, bài giảng tiếng Anh.
- Câu mô tả bắt đầu bằng "Dành cho bạn …" và nói một nhu cầu cụ thể, không nói chung chung kiểu "muốn tìm hiểu thêm".
- Bài ngắn mà mục nào cũng cần thì để file chỉ có một dòng ghi chú bắt đầu bằng `#`.

## Câu hỏi ở trạm kiểm tra và bài chẩn đoán

`checkpoints.txt` và `placement.txt` dùng cùng cách viết `Q:`, `*A)`, `E:`, `S:`. Khác biệt duy nhất là `S:` có thể trỏ tới mục của bất kỳ bài nào.

```text
@ grpo | tên trạm | đứng sau bài | các bài được hỏi | một câu giới thiệu
@ toan | tên nhóm | các bài được bỏ qua nếu đúng cả hai câu
```

Trong một trạm, dòng `drill: mã` chèn một bài tính tay. Mỗi bài tính là một hàm ở `source_and_tests/drills_v5.py`. Hàm nhận một bộ số và trả về câu hỏi, đáp án đúng, ba đáp án sai và lời giải. Đáp án đúng luôn do mã tính ra, không gõ tay.

## Thuật ngữ

`terms.txt`, mỗi dòng một từ: `Tên | cách viết khác; cách nhau bằng dấu chấm phẩy | mục dạy nó | nghĩa | ví dụ`. [Các quy ước còn lại](STUDY_V5.md#thuật-ngữ-và-ký-hiệu).

## Kiểm tra

```bash
.venv/bin/python source_and_tests/ux_tool.py
```
