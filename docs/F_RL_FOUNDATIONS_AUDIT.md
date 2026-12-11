# Rà soát F1–F8 và chương nền tảng RL

Làm sâu **22 bài hiện có: F1–F8 và R1–R14**, giữ stable IDs. Thêm **R15–R17** sau R14, trước progress registration; roadmap cập nhật theo phạm vi mới. Summary và quiz của các bài được rà được chuyển xuống sau toàn bộ teaching content. [Bảng rà từng bài](../curriculum_data/f_rl_foundations_v5/audit_matrix.json).

## Phần làm sâu trong các bài hiện có

| Bài | Bổ sung chính |
|---|---|
| F1 | Law of total variance, conditional integration/Rao–Blackwell idea, target/unit/cost và mean-versus-tail estimands. |
| F2 | Population/empirical/family-constrained MLE, boundary optimum và probability scoring khác argmax accuracy. |
| F3 | Exact finite marginalization, straight-through counterexample, estimator classes và variance-reduction scope. |
| F4 | Clip/aggregate noncommutation, microbatch denominators, loss units và adaptive optimizer state. |
| F5 | Frozen parameters khác detached computation, shared ownership và graph correctness khác task specification. |
| F6 | Convex-hull boundary của head output, projection/dropout exceptions và empty-key visibility. |
| F7 | Whole-block causality, normalization qua time, cache equivalence và parameter/payload/latency distinctions. |
| F8 | Capped-prefix versus completed-path laws, EOS/stop visibility, packing/shift/valid-target count. |
| R1 | State/observation/information/horizon contracts; pure token MDP khác tool agent; reward/data/objective choices. |
| R2 | Policy/horizon-indexed values, action-gap sensitivity; task advantage khác group/teacher coefficients. |
| R3 | Discount ngoài score, direct dependencies và exact two-step gradient enumeration. |
| R4 | Surrogate inequality khác return guarantee; KL direction/state weighting và drift diagnostics. |
| R5 | Cumulative regret khác best-arm identification; fixed exploration cost và tracking step sizes. |
| R6 | Value-error→greedy-policy-loss bound, residual assumptions và exact/sampled stopping rules. |
| R7 | TD semi-gradient khác residual-gradient objective, double-sampling issue và moment conditions. |
| R8 | Formal rare-branch visitation counterexample, GLIE và per-entry learning-rate clocks. |
| R9 | Independent two-state linear off-policy TD mean-update divergence; stabilization names không thay convergence proof. |
| R10 | Baseline cancellation khác action-dependent bootstrap error; shared-trunk và target-policy time scales. |
| R11 | Affine/tanh density Jacobians, clipping atoms và entropy/temperature units. |
| R12 | Summary aliasing, belief sufficiency, active sensing và privileged-critic information sets. |
| R13 | Return invariance khác learning dynamics; cost/continuing objectives và potential-version accounting. |
| R14 | Direct method và one-step doubly robust OPE, nuisance/coverage assumptions và finite counterexamples. |

Sửa **73 fields có old-value guards**, gồm learning outcomes, các phát biểu quá rộng, quiz wording và hai fields của roadmap. Các sửa quan trọng: prefix không mặc định đủ information cho mọi tool agent; OPD coefficient không tự là task advantage; bỏ universal MC/TD variance ranking; làm rõ actor/critic architecture costs, GAE boundaries và các thẻ Transformer còn overclaim quality/runtime/stability.

## Ba bài nền tảng mới

- **R15 · Model-based RL và Dyna:** real versus simulated experience, planning/critic/model roles, stochastic-model expectations, model exploitation, fixed-policy uniform model-error bound, MPC/search và budgets. Toy hai real transitions rồi planning lan value về .9; model sai có residual0 nhưng true value khác.
- **R16 · Average reward:** gain, differential bias, recurrence/start assumptions, anchored Poisson equation, singularity, fixed-policy discount limits, differential TD, per-decision/per-time và ratio-of-totals. Chain hai trạng thái có gain1 và anchored bias(0,5); cycle example cho rate.4 khác mean cycle-ratios2/3.
- **R17 · Constraints và risk:** feasible CMDP formulation, episode-start mixtures, penalty/dual signs, expected/chance/pathwise constraints, units/discounted costs và lower-tail CVaR với atoms. Toy feasible risky mixture.2 đạt reward1.4; worst-quarter value.6 cần fractional boundary mass.

Mỗi bài mới có objectives, prerequisites, worked examples, summary, nguồn, **6 quiz**, **3 Learning Studio prompts** và lab standard library. Tổng cộng **62 quiz mới** (44 trong bài hiện có,18 trong bài mới), **66 prompts được cập nhật**, **9 prompts mới**, **6 lab mới**. Ba lab gắn với R15–R17; ba lab bổ sung trong R3/R9/R14. [Lab sources](../labs/f_rl_foundations_v5/).

## Nguồn và phạm vi bằng chứng

Đọc các phần cần dùng của primary Dyna paper, Wan–Naik–Sutton average-reward paper, Jiang–Li DR OPE, CPO và CVaR variational formulation; MBPO dùng abstract/metadata cho context về short model rollouts. [Source-review ledger](../curriculum_data/f_rl_foundations_v5/source_review.json) tách rõ phần đã đọc, các URL thất bại và textbook draft không được gọi là final2018 edition. Các finite fixtures/derivations là independently authored examples, không nhận đã reproduce Dyna, DQN/Atari, Baird, CPO hoặc train một neural model.

## Trạng thái bản cập nhật

Snapshot có **263 mục điều hướng, 261 trang nội dung, 259 bài có quiz, 296 ví dụ Python nhúng, 28 GPU scripts và 174 lab Python độc lập**. Đã build HTML và kiểm tĩnh authoring catalogue/payload, IDs/links/headings, answer indices, summary/quiz order, coverage/ledger, stage order, Python syntax và inline JavaScript syntax. Expected inventory counts trong test files được cập nhật theo catalogue.

**Không chạy test suite, lab, stochastic simulation, browser rendering, training/inference hay empirical replication. Chưa commit/push.** Static/build checks không chứng minh learning efficacy, algorithm performance hoặc browser rendering. [Release status](../curriculum_data/f_rl_foundations_v5/release_status.json).
