# Rà soát Offline RL · O1–O9

Đã rà đủ **O1–O6**, giữ stable IDs, sửa các phát biểu vượt phạm vi bằng chứng và làm sâu ngay trong bài. Thêm **O7–O9** để lấp ba method families chưa có bài riêng. Bài cũ có khoảng 1.300–1.700 teaching words/bài; bài mới trên 1.000 words. Độ dài chỉ là tín hiệu rà soát, không là chứng nhận correctness.

| Bài | Nội dung được sửa/làm sâu |
|---|---|
| O1 · Offline protocol | Offline/off-policy/data-access; indistinguishable worlds; coverage/occupancy/confounding; episode splits, terminal/truncation masks, OPE/selection và offline-to-online budgets. |
| O2 · BC/TD3+BC | Conditional means/multimodal actions; AWR subproblem; đúng actor-Q1 denominator và detach của TD3+BC; offset/reduction/action-unit effects; filtering reward luck; DAgger/OPD scope. |
| O3 · CQL | Penalty = H(behavior)+KL tới Boltzmann scores; shift invariance; expected-bound assumptions; missing finite minimizer cho unseen coordinates; continuous proposals/base measure/log bias; α/temperature và Cal-QL limits. |
| O4 · IQL | Ba losses/gradient closures; mean transition dynamics trước expectile qua action values; outlier sensitivity; τ/actor-temperature/clipping khác nhau; in-sample fitting không khóa actor support. |
| O5 · SEEM | Cross-kernel local dynamics, max real eigenvalue parts, finite-step spectral radius, forcing/boundaries và nonnormal transient growth; source assumptions và LayerNorm vector-bound limitations. |
| O6 · ReD/ODPR | Conditional resampling laws, outcome-selected critic targets, true-advantage covariance argument, proxy error, trajectory/transition units và ESS; ODPR v3/OPER v4 naming scope. |
| O7 · Policy constraints | Support/density, restricted Bellman operator, hai KL directions, BCQ candidates/perturbations, BEAR/MMD và state-weighting/behavior-estimation limits. |
| O8 · Model-based Offline RL | MOPO/MOReL, model exploitation, calibrated bounds khác uncertainty proxy, shared ensemble bias, value-relevant errors và rollout/data/evaluation budgets. |
| O9 · Sequence modeling | Decision Transformer/RvS, achieved RTG khác desired budgets, causal masks, normalized/average target recurrences, hindsight-selection counterexample và matched ablations. |

## Sửa các hiểu nhầm trong phần cũ

- SFT/fixed-pair DPO có thể dùng offline data, nhưng không tự là cùng offline Bellman-control algorithm hay thừa hưởng mọi theorem.
- TD3_BC chính chủ dùng mean absolute **Q1 ở actor actions**, rồi detach coefficient. Không nhầm với Q ở dataset actions hoặc detach toàn actor-gradient path.
- CQL conservative penalty không có oracle OOD labels; theorem về expected policy value không tự là pointwise/safety guarantee.
- IQL vẫn bootstrap và neural actor có thể OOD; high expectile không tự robust với outliers hoặc đúng khi áp trực tiếp lên noisy realized rewards.
- SEEM analysis có assumptions về setting/kernel/actions/step size; LayerNorm không tự chặn whole learned Q/gradient network.
- Positive resampling weights giữ row support, không tự giữ deployed actor safe hoặc conditional dynamics không đổi. Return/estimated-advantage priorities không có guarantee của true-advantage construction.

Có **84 guarded field edits**, gồm hai fields roadmap; **10 guarded diagram edits** làm rõ schematic/toy thay vì theorem evidence. **30 câu quiz cũ được biên tập lại, thêm 36 câu mới**, **27 tailored studio prompts** và **9 worksheet standard-library**. Summary/refs/quiz được đưa sau toàn bộ phần học trong các bài được rà. Stochastic examples cũ được giữ nhưng bỏ lời hứa về realized outputs/benchmark gains.

## Nguồn và phạm vi

Đối chiếu các phần liên quan của [Offline RL tutorial](https://arxiv.org/html/2005.01643), [TD3_BC code](https://github.com/sfujim/TD3_BC/blob/main/TD3_BC.py), [CQL](https://arxiv.org/html/2006.04779), [IQL](https://arxiv.org/html/2110.06169), [SEEM v2](https://arxiv.org/html/2310.04411v2), [ODPR v3](https://arxiv.org/html/2306.05412v3), [BCQ](https://proceedings.mlr.press/v97/fujimoto19a/fujimoto19a.pdf), [BEAR](https://arxiv.org/html/1906.00949), [MOPO](https://arxiv.org/html/2005.13239), [MOReL](https://arxiv.org/html/2005.05951), [DT](https://arxiv.org/html/2106.01345) và [RvS](https://arxiv.org/html/2112.10751v2). Các sources khác và đoạn được đọc được ghi trong [source review](../curriculum_data/offline_rl_v5/source_review.json).

Không audit mọi proof/code hoặc tái lập empirical results. Các numeric cases mới là algebra trên hypothetical finite laws; không phải trained model measurements. [Audit matrix](../curriculum_data/offline_rl_v5/audit_matrix.json) ghi before/after theo bài; [inventory](../curriculum_data/offline_rl_v5/inventory.json) ghi counts.

## Tích hợp và kiểm tĩnh

Stage `offline_rl_v5.py` chạy sau Mid-training, trước framework-map/progress registration. Ba bài mới ở ngay sau O6 và cùng nhóm Offline RL; framework panel O1 thêm Transformers/Datasets cho sequence-policy/data workflows, giữ 118 unique projects và 69 panels. Roadmap cập nhật O1–O9. Các bài khác ngoài scope và roadmap được đối chiếu không đổi trong authoring catalogue.

Đã build HTML và kiểm tĩnh source/embedded-Python syntax, inline-JS syntax, stable lesson/heading IDs, answer indices, internal links, source payload/stage ordering, framework registration, coverage/review ledger và artifact digest. Inventory hiện tại: **272 navigation entries, 270 content pages, 268 bài có quiz, 311 embedded Python examples, 28 GPU scripts, 189 standalone labs**. Inventory expectations trong file test được cập nhật, không thực thi các tests.

**Không chạy test suite, worksheets, browser rendering, simulator, model training/evaluation hoặc kiểm GitHub Pages.** [Release status](../curriculum_data/offline_rl_v5/release_status.json) ghi đúng phạm vi.
