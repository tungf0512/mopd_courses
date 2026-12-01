# Lab thực hành v5: tự xây, đối chiếu và chẩn đoán

Đây là **reference code và bài tập**, được viết cho bản nâng cấp nội dung. Theo yêu cầu người dùng, lần cập nhật này **không chạy các lab hoặc bộ test**. Các assertions trong file là phép kiểm dành cho người học chủ động chạy, không phải kết quả PASS được báo sẵn. Không có benchmark LLM/GPU đã đo trong bundle này.

Từ thư mục gốc repo, chọn một file, ví dụ:

```bash
.venv/bin/python labs/implementation_v5/calculus_gradients.py
```

Các lệnh là hướng dẫn cho lần thực hành sau, chưa được thực thi trong lượt cập nhật này. Dependencies dùng NumPy/PyTorch của môi trường khóa; không cần tải dataset, torchvision hoặc cài upstream RL frameworks cho các file local.

| Bài | Reference | Điều cần tự chứng minh/kiểm |
|---|---|---|
| B7 | `calculus_gradients.py` | Gradient tay, finite differences, autograd; JVP/VJP; saddle. |
| B1/F1/M1 | `linear_algebra_probability.py` | Projection/residual, null space, MLE/posterior, MC SE. |
| N2 | `cnn_from_scratch.py` | NCHW cross-correlation, dx/dw, stride/padding, max-pool convention. |
| F6/F7/N5 | `transformer_from_scratch.py` | Causal mask, cache token/chunk, RoPE/GQA, weight tying, checkpoint. |
| R3/R4/R10/Chương2 | `ppo_grpo_one_batch.py` | Bốn case clipping, masks, reduction, group fallback và GAE trace. |
| CL1 | `kmeans.py` | Assignment/update, objective và policy giữ cụm rỗng. |
| CL2 | `gmm_em.py` | Log-space responsibilities và exact full-batch M-step một chiều. |
| CL3 | `hmm_inference.py` | Forward/backward/Viterbi so enumeration nhỏ, một Baum–Welch step. |
| B2/F8 | `tokenizer_contracts.py` | UTF-8 round-trip, Unicode và target-mask shifting; codec không phải BPE. |
| FW3 | `framework_trace.py` | Local reward/payload contract, std/singleton convention khác upstream. |
| S5 | `scaling_analysis.py` | Synthetic fit/held-out configurations hoặc CSV có provenance. |
| D5/MR9/MR10 | `research_portfolio.py` | Ba project TOY, config/manifest/raw outputs do người học tự tạo khi chạy. |

## Ba mức thực hành

1. **Có hướng dẫn:** đọc reference, chú giải shape, biến cố định và tác dụng từng dòng. Viết dự đoán output trước khi chạy.
2. **Faded:** sao chép một file `exercises/*.py.txt` sang file làm riêng và điền chỗ thiếu. Đuôi `.txt` giữ các bài cố ý chưa hoàn chỉnh ngoài inventory script chạy độc lập.
3. **Độc lập:** viết từ đặc tả mà không nhìn reference. Sau đó đối chiếu một oracle khác cách tổ chức, tìm failure case và giải biến thể.

Không chỉnh reference để làm lời giải sai trông đúng. Với numerical differences, kiểm dtype, tolerances, masks và cùng hàm đang so. TinyGPT giữ LayerNorm/GELU, learned positions hoặc RoPE, và tied weights có khai báo; nó không phải bản sao của nanochat.

## Phần cứng và giới hạn

Reference mặc định CPU với tensor/dataset rất nhỏ. Những file dùng torch chủ động giữ dữ liệu trên CPU; đổi sang MPS/CUDA là một bài mở rộng, cần xét float64/kernel/backend support, không chỉ thay tên device. Script Transformer có đoạn overfit một batch để chẩn đoán, không có assertion chất lượng held-out hay con số loss kỳ vọng được coi là đã đo.

Source walkthrough upstream nằm trong `docs/practice_v5/SOURCE_WALKTHROUGHS.md`; project protocols trong `docs/practice_v5/RESEARCH_PROJECTS.md`. Mỗi framework upstream cần environment riêng khi thật sự chạy, cùng phiên bản phần cứng/phần mềm phù hợp snapshot.

Phân tích S5 có tùy chọn `--plot build/scaling-diagnostic.png`. Chỉ tùy chọn này cần Matplotlib trong environment phân tích riêng; đường chạy mặc định không import thư viện vẽ. Figure mặc định được gắn nhãn SYNTHETIC, không phải dữ liệu training đã đo. Tùy chọn vẽ cũng chưa được chạy trong lần cập nhật.
