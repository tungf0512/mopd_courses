# Information Theory, Entropy, Cross-Entropy và KL — finite labs

Chín lab chỉ dùng Python standard library. Build đọc và nhúng source, không chạy code. **Chưa thực thi lab hoặc test trong đợt cập nhật này theo yêu cầu.** Tính tay trước khi tự chạy reference ở một thời điểm khác.

| Bài | File | Phép suy minh họa |
|---|---|---|
| IT1 | `coding_entropy.py` | Entropy1,5bits,Kraft1,ideal versus actual prefix/fixed length |
| IT2 | `joint_information.py` | Copy/XOR/rare-group joint,conditional và mutual information |
| IT3 | `proper_logloss.py` | Entropy floor,CE–KL và target-mass gradients |
| IT4 | `relative_entropy.py` | Negative contributions,support infinity,TV/Pinsker |
| IT5 | `divergence_geometry.py` | JS/disjoint support,scaled endpoints và Bernoulli local geometry |
| IT6 | `variational_identities.py` | Partition/tilt và ELBO/evidence/posterior gap |
| IT7 | `continuous_information.py` | Density units,quantized bins,Gaussian KL và same-coordinate invariance |
| IT8 | `sequence_chain_rules.py` | Joint trajectories,conditional sums và correct prefix occupancy |
| IT9 | `information_measurement.py` | Exact n2 histogram enumeration,mixture gap,log-space,reductions và entropy directions |

Đây là finite sums/analytic fixtures với domains được nêu, không là neural estimator, statistical experiment hoặc performance report. IT2/IT8 masses dùng Fractions;entropy/log values dùng floating point. IT4 trả infinity khi denominator support thiếu,không thêm epsilon để thay distributions. IT9 liệt kê toàn bộ bốn coin samples,không Monte Carlo. Không import Torch/Transformers,load model,download weights hoặc chạy training/autograd/optimizer. [Audit](../../docs/INFORMATION_THEORY_FUNDAMENTALS_AUDIT.md) · [Source scope](../../curriculum_data/information_theory_v5/source_review.json).
