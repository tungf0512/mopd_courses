# Lab nền tảng Transformer và SFT

TF1–TF3 và SF1–SF4 nhúng source của bảy file này. Chỉ dùng standard library, finite arrays và analytic derivatives; không import model/upstream, autograd, tokenizer runtime, PEFT hoặc DDP. **Chưa thực thi các labs trong đợt cập nhật này theo yêu cầu người dùng.**

| Bài | File | Bằng chứng cần tự tạo |
|---|---|---|
| TF1 | `architecture_contracts.py` | Shapes/visibility encoder/decoder/cross, cache offset và tied-gradient paths |
| TF2 | `attention_vjp.py` | Analytic one-query VJP, equal-values/single-key cases |
| TF3 | `block_geometry.py` | Norm cores, scalar Jacobian surrogates, FFN count và rotary identity |
| SF1 | `conditional_mle.py` | CE derivative, target-mask shift và context-gradient fixture |
| SF2 | `supervision_spans.py` | Compose supplied masks, empty targets và token-prefix divergence |
| SF3 | `packing_reductions.py` | Boundary visibility/targets, token/example/accumulation units |
| SF4 | `lora_gradients.py` | Rank-one forward/VJP, parameter count và mathematical merge |

Dự đoán trước khi thực hành; input guards chưa là bằng chứng đã chạy. Các fixtures không thay model/tokenizer/kernel thực hoặc certify packed/unpacked, merge hay GPU compatibility. Ví dụ GPU FW3 được lưu trong course/corrections với pin và template riêng; không có kết quả training mới. [Audit và giới hạn](../../docs/SFT_TRANSFORMER_FUNDAMENTALS_AUDIT.md).
