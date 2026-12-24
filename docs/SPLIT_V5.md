# Trang tách tệp và học khi mất mạng

Một lần build ra hai bản cùng nội dung:

| Bản | File | Dùng khi |
|---|---|---|
| Trang công khai | `latest/mopd-course-research-edition-v5-learning-science.html` cùng `latest/v5/` và `latest/sw.js` | Đọc trên mạng. Địa chỉ như cũ. |
| Bản một tệp | `latest/mopd-course-v5-mot-tep.html` | Chép đi, mở trên máy không có mạng, chạy bộ kiểm thử |

## Trang công khai tải gì

1. File HTML và `v5/khoa-hoc.js`: menu, tên bài, tên mục, lịch ôn, các đường học.
2. `v5/bai-….js`: nội dung của một nhóm bài, chỉ tải khi mở một bài trong nhóm. Nhóm chứa bài kế được tải trước lúc máy rảnh.
3. `v5/hinh-….js`: các sân chơi, đi kèm bài cần chúng.
4. `v5/tim-kiem.js`: chỉ tải khi mở ô tìm kiếm.
5. `v5/katex/`: KaTeX 0.16.9, giấy phép MIT, lấy từ npm.

Mỗi địa chỉ có `?v=` là mã băm của nội dung, nên sửa một bài thì người đọc chỉ tải lại nhóm chứa bài đó.

## Khi mất mạng

`sw.js` giữ lại mọi file đã tải. Bài đã mở đọc lại được, bài chưa mở thì trang nói rõ và có nút thử lại. Nút "Tải cả khóa" ở cuối trang chủ tải hết, khoảng 5 MB. Python chỉ chạy được khi mất mạng nếu đã chạy ít nhất một lần lúc có mạng. Phần này cần `https` hoặc `localhost`; mở file trực tiếp từ ổ đĩa thì trang vẫn đọc được nhưng không có service worker.

## Đo được gì

Đo ngày 24/12/2026 bằng Chromium, máy chủ trên máy, nén gzip, giả lập tốc độ mạng. Bản cũ là commit `0650d47`.

| Mạng | Bản cũ mở trang chủ | Bản tách mở trang chủ |
|---|---|---|
| 10 Mbps | 5,6 giây, 5,4 MB | 1,1 giây, 1,05 MB |
| 1,6 Mbps, máy chậm đi 4 lần | 29,5 giây, 5,4 MB | 6,0 giây, 1,04 MB |

Mỗi lần đo một lượt. Mở bài đầu tiên của một nhóm chậm hơn bản cũ khoảng nửa giây trên mạng yếu, vì lúc ấy nội dung mới được tải.

## Cách tách

`split_v5.py` mở bản một tệp trong Chromium, lấy các bài sau khi mọi bước dựng đã chạy xong, rồi ghi ra từng nhóm. Code của trang giữ nguyên, trừ những bước chỉ dùng để dựng bài. `split_page_v5.js` lo việc tải.

`test_split_v5.py` vẽ mọi bài trên cả hai bản và so từng bài một. Trang chủ là chỗ duy nhất khác nhau, vì có thêm phần học khi mất mạng.
