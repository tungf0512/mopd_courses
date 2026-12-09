# Bài thực hành Chương 2

| Bài | Lab | Ví dụ để tính trước |
|---|---|---|
| GR1 | [group_sampling.py](group_sampling.py) | Với p=1/2, G=4, mixed rate 0,875 và expected standardized score khoảng 0,4040. |
| GR2 | [prefix_credit.py](prefix_credit.py) | Q=(0,8;0,2), V=0,5, A=(0,3;−0,3) và gradient theo logit A bằng 0,15. |
| GR3 | [update_accounting.py](update_accounting.py) | Ba ratios 1,20/1,25/1,50. Hai trong bốn action terms có plateau. ESS của [1,1,1,9] là 12/7. |

Các ví dụ chỉ dùng Python standard library và dữ liệu hữu hạn. Mỗi file có thể chạy độc lập.
