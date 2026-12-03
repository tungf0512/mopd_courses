# Lab nền tảng Optimization, Backpropagation và Normalization

Chín files được nhúng vào OP1–OP3/BP1–BP3/NM1–NM3. Chỉ dùng Python standard library và supplied finite/analytic fixtures. **Chưa thực thi các labs trong đợt cập nhật theo yêu cầu người dùng.**

| Bài | File | Bằng chứng cần tự tạo |
|---|---|---|
| OP1 | `momentum_dynamics.py` | Hai momentum/look-ahead conventions, recurrence và indefinite Newton |
| OP2 | `adaptive_state.py` | Moment state, zero/None toy policy, coupled/decoupled decay |
| OP3 | `effective_step.py` | Unequal denominators, clipping/scale order, rank weighting và clocks |
| BP1 | `shared_graph.py` | Shared branches, stop-gradient, recurrent truncation và VJP seeds |
| BP2 | `tensor_vjp.py` | Affine/broadcast/reduction/softmax VJPs và structured sharing |
| BP3 | `graph_state_contracts.py` | Analytic frozen/detached paths, HVP và declared storage/replay records |
| NM1 | `normalization_statistics.py` | Batch/running estimators, train/eval và merged/split statistics |
| NM2 | `normalization_vjp.py` | LN/RMS/affine VJPs với epsilon/constant/singleton cases |
| NM3 | `initialization_geometry.py` | ReLU/dropout moments, fan scales và normalized-direction steps |

Tự tính trước khi mở reference; thay một convention và nêu kết luận nào đổi. Các files không gọi optimizer/autograd/normalization APIs, không mô phỏng đầy đủ PyTorch engine hoặc xác nhận AMP/DDP/backend parity. `None` và storage records ở BP3 là ký hiệu của declared toy paths, không là runtime observations. [Audit, nguồn và giới hạn](../../docs/OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md).
