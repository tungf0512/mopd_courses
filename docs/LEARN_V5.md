# Học xen kẽ, so hai trường hợp, ví dụ mẫu rút dần

Ba cách luyện này giúp người học nhận ra nên dùng cách nào và tự dựng lại được phép biến đổi, chứ không chỉ đọc hiểu. Dữ liệu là file chữ, `learn_v5.py` đọc và kiểm tra khi build.

## Bộ bài "Chọn cách nào?"

Mỗi bộ là một file `curriculum_data/choose_v5/<id>.txt`. Bài mẫu: [uoc-luong.txt](../curriculum_data/choose_v5/uoc-luong.txt). Trong một bài học, người học luôn biết câu hỏi nói về bài đó. Ở đây, mỗi câu là một tình huống lấy từ nhiều chương khác nhau. Việc đầu tiên của người học là nhận ra tình huống cần công cụ nào. Đó chính là điều họ phải làm khi gặp bài toán thật.

```text
@ tên bộ | các bài nên học trước (mã bài) | một câu giới thiệu
Q: tình huống …
*A) …
B) …
C) …
D) …
>B) …
>C) …
>D) …
E: …
S: mã mục để đọc lại (của bất kỳ bài nào)
P: (chỉ ở câu thứ hai của một cặp) chỗ khác duy nhất giữa hai tình huống, và vì sao nó đổi đáp án
```

- Mỗi bộ có 6 đến 12 câu, dẫn về ít nhất ba bài khác nhau. Các câu liền nhau nên thuộc các phương pháp khác nhau.
- **Tình huống phải cụ thể**: có số, có mục tiêu, có ràng buộc. Hỏi "nên làm gì", "chuyện gì xảy ra", "cái gì sẽ hỏng", đừng hỏi định nghĩa.
- **Bốn lựa chọn nên là bốn phương pháp hay bốn cách làm có thật**, mỗi cái đúng ở một tình huống khác. Phản hồi `>B)` nói: lựa chọn ấy hợp với tình huống nào, và chi tiết nào trong đề cho thấy nó không hợp ở đây.
- **Cặp**: hai câu liền nhau có cùng bối cảnh, chỉ khác đúng một chi tiết, và chi tiết ấy làm đổi đáp án. Câu thứ hai mang dòng `P:` (40 đến 320 ký tự). Mỗi bộ có ít nhất một cặp.
- Mọi luật khác về câu hỏi giống [QUIZ_V5.md](QUIZ_V5.md): bốn lựa chọn dài gần bằng nhau, phản hồi 25 đến 230 ký tự, đúng một đáp án đúng.

## Ví dụ mẫu rút dần

Mỗi file `curriculum_data/fade_v5/<tên>.txt` là một phép biến đổi chia thành từng bước. Lần đầu người học xem đủ các bước kèm lý do. Lần sau một bước bị che: người học tự viết ra giấy trước, rồi chọn bản đúng trong ba bản. Mỗi lần thử lại che thêm một bước, cho tới khi họ tự đi được gần hết. Bài mẫu: [softmax-ce.txt](../curriculum_data/fade_v5/softmax-ce.txt).

```text
#: mã mục | tên phép biến đổi
Đề bài: cho gì, cần tìm gì. Một hoặc vài dòng.
1. bước :: lý do, một câu
   - bản sai :: lỗi sinh ra bản sai này
   - bản sai :: lỗi sinh ra bản sai này
2. bước :: lý do
order: 5 3 2
```

- **3 đến 8 bước.** Mỗi bước một dòng, phần lớn là một công thức trong `$…$` (dùng `\dfrac` cho phân số đứng một mình). Lý do 10 đến 200 ký tự.
- **`order:`** ghi 2 đến 4 bước sẽ lần lượt bị che, theo thứ tự che. Thường bắt đầu từ bước cuối, vì bước cuối dễ đoán nhất khi đã thấy các bước trước, rồi lùi dần lên.
- **Mỗi bước có trong `order:` cần đúng hai bản sai**, bước khác thì không có. Bản sai là kết quả của một lỗi người học hay mắc: đảo dấu, quên quy tắc dây chuyền, đổi chiều KL, lẫn hai chỉ số. Ba bản dài gần bằng nhau. Giải thích của bản sai 25 đến 230 ký tự, nói thẳng lỗi đó.
- Khung ví dụ đặt ở cuối mục được ghi ở dòng đầu. Phép biến đổi phải đúng với ký hiệu và kết quả của mục đó.

## Kiểm tra

```bash
.venv/bin/python source_and_tests/learn_tool.py             # mọi bộ bài và mọi ví dụ
.venv/bin/python source_and_tests/learn_tool.py uoc-luong   # một file, gọi theo tên
```

## Trên trang

Đợt 4 thêm bốn cách luyện. Mỗi cách dựa trên một kết quả của khoa học học tập, và đều nằm trong `source_and_tests/learn_page_v5.js`, `ux_v5.js` và `study_v5.js`.

| Cách luyện | Người học thấy gì | Vì sao |
| --- | --- | --- |
| Hỏi độ chắc chắn | Bấm một đáp án thì chưa thấy lời giải. Phải chọn trước: *Chắc chắn*, *Nghiêng về nó* hoặc *Đoán thôi*. Nếu chắc chắn mà sai, trang nói rõ đây là câu đáng đọc kỹ nhất. Cuối bài có dòng "Khi chắc chắn, bạn đúng x trên y câu". | Hiệu ứng hypercorrection: sửa được một điều mình tin chắc thì nhớ lâu hơn. Người học cũng thấy mình tự tin đúng chỗ hay sai chỗ. |
| Ôn đến khi đúng, ở nhiều ngày | Trong phần Ôn hôm nay, câu sai quay lại tối đa ba lần trong cùng lượt. Câu đoán trúng thì không được lên bậc. Trăng tròn ("còn nhớ") cần ba ngày khác nhau, mỗi ngày đúng từ 80% số câu của bài. Không còn kiểu "một lần làm lại sau ba ngày". | Successive relearning: nhớ lại tới khi đúng, lặp ở nhiều buổi cách nhau. |
| Viết trước khi xem tóm tắt | Tóm tắt cuối bài được che. Người học viết ra các ý chính mình nhớ, rồi mới mở để so. Sau đó họ đánh dấu những ý mình đã tự viết ra. Ai không muốn viết có nút "Xem luôn tóm tắt". | Hiệu ứng testing (retrieval practice): cố nhớ ra mới là lúc học. Đọc lại tóm tắt chỉ cho cảm giác là đã biết. |
| Chọn cách nào? và ví dụ rút dần | Xem hai phần ở trên. | Học xen kẽ, so hai trường hợp gần nhau, và fading của worked example. |

Lưu trữ:

| Khóa | Nội dung |
| --- | --- |
| `mopd_sure_v5` | `'0'` khi người học tắt bước hỏi độ chắc chắn |
| `quizScores[id].q[key][5]` | độ chắc: 2 chắc chắn, 1 nghiêng về, 0 đoán |
| `quizScores[id].days` | những ngày đã nhớ lại được bài |
| `quizScores[id].t` | `[ngày, đúng, tổng]` của các thẻ trong bài được ôn hôm ấy |
| `quizScores['chon:<bộ>']` | `stop: [đúng, tổng, lúc làm, số lần]`, và `planned` khi hai tình huống của bộ đã vào phần ôn |
| `mopd_recall_v5` | `{bài: {text, open, got}}` |
| `mopd_fade_v5` | `{ví dụ: số lần che đã làm xong}` |

Thẻ ôn của một tình huống có khóa `x:<bộ>:<câu>`. Thẻ nằm trong sổ của bài mà dòng `S:` dẫn tới. Khi người học đã học hết các bài một bộ cần, hai tình huống của bộ ấy được đưa vào phần Ôn hôm nay. Nhờ đó việc trộn chương còn tiếp tục sau khi đã làm xong bộ.

Trong kiểm thử, bước hỏi độ chắc chắn mặc định tắt để một cú bấm vẫn trả lời được (`conftest.py`). Test nào cần bước này thì đánh dấu `@pytest.mark.sure`. Các test của đợt 4 nằm trong `test_learn_v5.py`.
