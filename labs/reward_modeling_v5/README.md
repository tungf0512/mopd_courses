# Lab nền tảng Reward Modeling

Sáu file được nhúng vào RM1–RM6 khi build. Chỉ dùng standard library, finite fixtures và analytic derivatives; không gọi model/API, không train neural RM hoặc chạy upstream/DDP. **Chưa thực thi labs trong đợt cập nhật này theo yêu cầu người dùng.**

| Bài | File | Bằng chứng cần tự tạo |
|---|---|---|
| RM1 | `scalar_head.py` | Last-valid pooling, linear-head gradient và centering penalties |
| RM2 | `ranking_ties.py` | PL/composite likelihood, PL score gradient và Davidson outcomes |
| RM3 | `ensemble_uncertainty.py` | Mixture entropy, gauges, temperature và risk/coverage |
| RM4 | `selection_pressure.py` | Rare-exploit amplification, regret và shared ensemble error |
| RM5 | `multiobjective.py` | Pareto/weights/units, missing-head means và opposing preferences |
| RM6 | `process_targets.py` | Product/min/mean, event bounds, future value và step-count effects |

Dự đoán và suy bằng tay trước khi thực hành. Source validation guards kiểm miền input khi người học chạy, không là bằng chứng đã chạy. Các quantities là toy arithmetic, không là benchmark hoặc calibrated uncertainty của model thật. [Audit, sources và giới hạn](../../docs/REWARD_MODELING_FUNDAMENTALS_AUDIT.md).
