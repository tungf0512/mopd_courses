# Lab nền tảng Linear Algebra, Probability và Calculus

Chín file được nhúng vào LA1–LA3/PB1–PB3/CA1–CA3. Chỉ dùng Python standard library và supplied finite/analytic fixtures; không cần dependencies mới. **Chưa chạy các labs trong đợt cập nhật theo yêu cầu người dùng.**

| Bài | File | Bằng chứng cần tự tạo |
|---|---|---|
| LA1 | `spaces_systems.py` | Null directions, hệ rộng, inconsistent equation, coordinates và noncommuting maps |
| LA2 | `projections_ridge.py` | Projection/residual orthogonality, minimum norm và ridge đổi prediction |
| LA3 | `spectrum_pca.py` | Low-rank errors, centered/scaled PCA, PSD counterexample và inverse sensitivity |
| PB1 | `events_conditioning.py` | Conditional outcome spaces, rare-label Bayes và zero-covariance dependence |
| PB2 | `moments_estimators.py` | Within/between variance, signed dependence và ordinary/self-normalized IS |
| PB3 | `density_transforms.py` | Density khác mass, inverse branches, Jacobian, inverse CDF và entropy units |
| CA1 | `limits_integrals.py` | Quotients/kinks, midpoint approximation, signed integral và FTC chain factor |
| CA2 | `curvature_constraints.py` | Exact quadratic Taylor/steps, higher-order stationary points và feasible tangent |
| CA3 | `expectation_derivatives.py` | Direct/score/boundary terms, parameter coordinates và discrete threshold |

Tự tính và dự đoán trước khi mở reference; đổi một assumption rồi giải thích kết luận nào còn giữ. Các files không là general SVD/QR/linear-system solvers, random Monte Carlo experiments hoặc neural training. Input guards và analytic references không thay kết quả thực thi. [Audit, nguồn và giới hạn](../../docs/MATH_FOUNDATIONS_AUDIT.md).
