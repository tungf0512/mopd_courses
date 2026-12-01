# [Tên vấn đề cụ thể và phạm vi]

Trạng thái: **NOT_RUN** cho tới khi có execution logs. Xóa hoặc cập nhật nhãn này theo artifact thật, không theo dự đoán.

## Câu hỏi và bối cảnh

- Trigger/failure case cụ thể là gì? Ai hoặc workflow nào bị ảnh hưởng?
- Baseline đang làm gì, giả thuyết cơ chế nào giải thích thất bại?
- Đây là source audit, synthetic reasoning, CPU toy hay LLM experiment?

## Thiết kế đã khóa

Ghi dữ liệu/splits/provenance, code/model/tokenizer/framework revisions, baseline, ablations, budget/denominator, checkpoint selection và stopping rules. Nêu một alternative explanation cùng phép kiểm phân biệt nó.

## Tái hiện

Command chính xác, environment, hardware/dtype, files cần chuẩn bị, hashes và output paths. Phân biệt bước correctness với bước training/evaluation. Nếu chưa chạy, giữ command là hướng dẫn và status NOT_RUN.

## Kết quả

Chưa có kết quả. Chỉ thêm measured values sau khi có raw outputs/logs; ghi synthetic values trong bảng riêng có nhãn rõ. Không gán kết quả snapshot cũ sang source mới.

| Claim | Raw evidence/source locator | Scope | Alternative explanation |
|---|---|---|---|
| [Điền khi có bằng chứng] | [File/path/run ID] | [Điều kiện] | [Điều gì còn có thể giải thích] |

## Độ bất định và giới hạn

Problem sampling, training seeds, missing runs, budget coverage, metric assumptions và phần chưa kiểm. Không biến một confidence interval của problems thành uncertainty của quá trình training nếu không có dữ liệu cho điều đó.

## Bài học và bước tiếp

Kết luận hẹp nhất được evidence hỗ trợ là gì? Counterexample nào khiến cần sửa claim? Contribution nhỏ nào có thể kiểm được độc lập? Nếu chia sẻ, giữ links tái hiện và ghi AI assistance khi phù hợp policy dự án.
