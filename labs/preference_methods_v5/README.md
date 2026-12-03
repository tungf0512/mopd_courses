# Lab nền tảng IPO, SimPO và KTO

Sáu chương IP1–IP2, SP1–SP2, KT1–KT2 nhúng nguyên source Python tương ứng khi build. Các file chỉ dùng standard library; không gọi model, API, upstream trainer hoặc training/DDP. Main blocks in các fixtures số học để người học tự đối chiếu sau khi đã suy bằng tay. **Chưa thực thi các labs trong đợt cập nhật này theo yêu cầu người dùng.**

| Bài | File | Cơ chế |
|---|---|---|
| IP1 | `ipo_population.py` | Expected wins và finite-distribution optimum; đổi opponent μ |
| IP2 | `ipo_estimator.py` | Symmetrization, repeated-pair optimum và triangle compromise |
| SP1 | `simpo_margin.py` | Base sigmoid margin, γ/β và analytic score derivatives |
| SP2 | `simpo_lengths.py` | Valid probability-tree scores, sums/means, shared prefix và masks |
| KT1 | `kto_utility.py` | Bounded utility, detached-point derivative và BCE contrast |
| KT2 | `kto_reference.py` | Exact/proxy KL, clamp/rank/count conventions và class masses |

Mỗi fixture khai báo assumptions; score-coordinate derivatives không bảo đảm cùng probability changes sau neural optimizer step. Các validation guards trong code kiểm miền input khi người học chạy, chưa là bằng chứng lab đã được thực thi. [Báo cáo và nguồn](../../docs/IPO_SIMPO_KTO_FUNDAMENTALS_AUDIT.md).
