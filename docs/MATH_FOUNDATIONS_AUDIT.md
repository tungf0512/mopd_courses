# Rà soát Linear Algebra, Probability và Calculus — 03/12/2026

> Hồ sơ đợt LA1–LA3/PB1–PB3/CA1–CA3. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-math-foundations-2026-12-03`. Baseline: commit `003c1f7`, 184 mục điều hướng, 182 trang nội dung và 180 bài có quiz. Đợt này bổ sung chín bài và làm chặt các phát biểu nền tảng; **không chạy test, browser, lab hoặc training** theo yêu cầu.

## Phần đã có và phần cần bổ sung

B1 đã có vector/matrix/rank/SVD nhập môn và ví dụ projection. F1 có probability/Bayes/Monte Carlo/IS; M1–M2 có distribution catalog, concentration và limit theorems. B7 đã có multivariate chain rule/JVP/VJP/Hessian; F3/F4/F5 có gradient estimators, optimization và backprop. TF/SF/EM/PG còn có các ứng dụng cụ thể. Vì vậy đây là phần nối và đào sâu, không coi toàn bộ ba môn toán trước đó vắng mặt.

| Bài mới | Khoảng trống được bổ sung | Bằng chứng học tập |
|---|---|---|
| LA1 — Spaces và systems | Span/basis/coordinates, bốn không gian, rank–nullity, injective/surjective và consistency | Giải hệ rộng và null direction; phân biệt affine với linear và kiểm composition |
| LA2 — Projection và least squares | Orthogonality, QR, pseudoinverse/minimum norm, ridge và metric/numerics | Tính projector/residual, nghiệm không duy nhất và trade-off khi thêm ridge |
| LA3 — Spectrum và conditioning | PSD/SVD, low-rank error norms, centered PCA, feature scaling và stability | Tính PCA 2D và reconstruction error; dựng perturbation amplification |
| PB1 — Events và conditioning | Sample space, joint/marginal, base rate, selection và các loại independence | Enumerate hai xu; tính Bayes và counterexample covariance0 nhưng phụ thuộc |
| PB2 — Moments và estimators | Tower/total variance, squared-risk projection, MSE, LLN/CLT/SE, IS/SNIS/ESS | Tách trong/giữa nhóm, signed dependence và finite-sample estimator bias |
| PB3 — Densities và transforms | PMF/PDF/CDF/atoms, continuous conditioning, inverse branches/Jacobian, Gaussian rank và entropy units | Bảo toàn event mass; phân biệt density lớn với probability; tính two-branch transform |
| CA1 — Giải tích một biến | Limit/value/continuity, derivative, tích phân có dấu và FTC | Tự suy quotient và upper-bound chain factor; đọc finite approximations đúng phạm vi |
| CA2 — Curvature và constraints | Taylor, stationary/PSD/convexity distinctions, GD step, metric/coordinates và feasible directions | So quartics, tính quadratic steps và equality-constrained optimum |
| CA3 — Derivative của expectation | Direct/distribution terms, interchange conditions, Leibniz boundary, score/pathwise/threshold | Tính Bernoulli θX, Uniform moving support và Gaussian moment derivatives |

LA1–LA3 nằm sau B1; PB1–PB3 sau F1; CA1–CA3 sau B7. Đây là các nhánh có liên kết qua lại, không yêu cầu học tuyến tính theo thứ tự menu: nếu chưa học đạo hàm/tích phân, đọc CA1 trước B7; LA1 và PB1 có thể học song song; PB3 dùng CA1/Jacobian và CA3 dùng thêm PB1–PB3. [Audit matrix](../curriculum_data/math_foundations_v5/audit_matrix.json) ghi prior coverage và từng outcome.

## Những phát biểu cũ được làm chặt

Có **38 field/object edits có old-value guards**: B1 có 13, F1 có 10, F3 có 9, M2 có 6. Đây là số trường/đối tượng cập nhật, không phải 38 lỗi toán học độc lập. Các chỉnh sửa chính:

- Tách coordinates khỏi semantic axes, dot magnitude khỏi cosine, linear khỏi affine; nêu zero-vector/rank/shape conditions.
- Giới hạn SVD approximation theo Frobenius/spectral norms; tách low rank khỏi update magnitude/task performance. Condition number cần problem/norm; positive eigenvalue ratio dùng trong SPD setting.
- Phân biệt LLN, standardized CLT và finite-n Gaussian approximation. Dependence có thể tăng hoặc giảm variance; không luôn suy effective count thấp hơn raw count.
- Scope unbiased mini-batch/ordinary IS theo sampling/support/integrability; phân biệt SNIS, clipping và weight-ESS diagnostic.
- Thêm direct-integrand và interchange conditions của gradient identities; bỏ universal variance ordering giữa score/pathwise, và tách valid baseline khỏi variance reduction.
- Nêu positive threshold cho Markov/Chebyshev, tránh σ=0 degeneracy; không nói Hoeffding luôn chặt hơn mọi Chebyshev bound.

Crosslinks nối các nhánh mới với F2/F3/F4, M1/M2, CL1, SF4 và EM2 cùng roadmap/resources. Mapping Nathan Lambert được giữ nguyên.

## Nguồn đối chiếu và cách hiểu ví dụ

Đã đọc selected passages trong [Mathematics for Machine Learning](https://mml-book.github.io/book/mml-book.pdf) về spaces/maps, projection, SVD, probability/independence/change-of-variables, Taylor và PCA; [Boyd–Vandenberghe](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf) về convexity, optimality, constraints và descent; [Nick Higham](https://nhigham.com/2020/03/19/what-is-a-condition-number/) về conditioning gắn với problem/data/norm. Các numeric matrices và risk calculations là finite teaching fixtures tự suy, không phải kết quả solver/training được đo.

Probability đối chiếu [UW conditional expectation/total variance](https://faculty.washington.edu/yenchic/20A_stat512/Lec4_conditional.html) và [Imai, Theorems 1/8/9](https://imai.fas.harvard.edu/teaching/files/Convergence.pdf) cho moments/LLN/CLT. Calculus dùng [OpenStax derivative](https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative), [FTC](https://openstax.org/books/calculus-volume-1/pages/5-3-the-fundamental-theorem-of-calculus) và [Mohamed et al.](https://jmlr.org/papers/v21/19-346.html) cho estimator regularity/interchange/variance. Uniform support failure là standard counterexample cũng được paper này trình bày; không nhận đó là kết quả mới.

[Source review](../curriculum_data/math_foundations_v5/source_review.json) ghi phần đã đọc và giới hạn; [source snapshots](../curriculum_data/math_foundations_v5/source_snapshots.json) ghi hash cùng one-based PDF pages của hai giáo trình tải về để đọc. Không coi việc có source/hash là chứng nhận toàn bộ giáo trình hay mọi claims trong nguồn đã được audit.

## Inventory và trạng thái kiểm tra

- **9 bài, 9 lab CPU, 36 quiz và 27 prompt Learning Studio mới**. Prose giảng dạy mỗi bài mới có **815–947 từ** theo bộ đếm repo, không tính code/quiz/nguồn; độ dài chỉ là tín hiệu rà soát, không là điểm correctness.
- [Inventory](../curriculum_data/math_foundations_v5/inventory.json): **193 mục điều hướng, 191 trang nội dung, 189 bài có quiz; 217 code examples, 28 GPU scripts, 91 standalone labs** toàn repo. CSV/ledger/progress và count expectations đã đồng bộ.
- [Labs](../labs/math_foundations_v5/README.md) dùng standard library và analytic/finite examples; không cài dependencies mới, không gọi upstream model hoặc numerical general-purpose solvers.

Đã build HTML và kiểm source/cú pháp bằng Python AST, JSON parse, `node --check` và diff whitespace. Không thực thi lab bodies, inline JavaScript hoặc test runner. Phạm vi này chưa xác nhận rendering/KaTeX, lab outputs, optimizer/statistical experiments, transfer hoặc learning outcomes. [Release status và HTML hash](../curriculum_data/math_foundations_v5/release_status.json); các báo cáo PASS cũ chỉ áp dụng snapshot gốc.
