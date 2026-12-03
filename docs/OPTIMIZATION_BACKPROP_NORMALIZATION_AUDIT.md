# Rà soát Optimization, Backpropagation và Normalization — 03/12/2026

> Hồ sơ đợt OP1–OP3/BP1–BP3/NM1–NM3. Bản hiện tại có 208 trang nội dung/206 bài có quiz; xem [Attention/Positional Encoding/KV Cache](ATTENTION_POSITION_CACHE_FUNDAMENTALS_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-optimization-backprop-norm-2026-12-03`. Baseline: commit `4bd2f5d`, 193 mục điều hướng, 191 trang nội dung và 189 bài có quiz. Đợt này bổ sung chín bài, sửa các phát biểu thiếu scope và build HTML; **không chạy test, browser, lab hoặc training** theo yêu cầu.

F4/F5 đã có SGD–Adam, backprop, initialization và norm nhập môn. B7/CA2 có gradients, Hessian và quadratic steps; TF2/TF3 có attention VJP, residual/norm geometry; SF3/SF4 và EM1 đã có reductions, frozen-base và shared-gradient paths. Audit không coi các phần ấy vắng mặt. Khoảng trống chủ yếu là nối math, tensor axes, state và thứ tự cập nhật thành những bài có thể tự suy.

## Optimization

| Bài mới | Nội dung bổ sung | Bằng chứng học tập |
|---|---|---|
| OP1 — Dynamics | Momentum sum/EMA, characteristic roots, look-ahead conventions, preconditioning/Newton, backtracking và budget | Tính hai steps, phân biệt local direction/finite decrease, dựng Newton đi về maximum |
| OP2 — Adaptive state | Raw moments/bias correction, epsilon/scaling, None/zero, coupled L2/AdamW và decay exposure | Tính Adam với current gradient0 nhưng update khác0; so state và number of steps |
| OP3 — Effective step | Unequal denominators, accumulation/clipping order, AMP, DDP averaging, clocks và resume | Tính mean5 thay vì4, clip/unscale counterexample và global-count rank weighting |

Các bài nằm sau F4. Chúng dùng CA2/PB2 khi cần curvature/moments, không thay thế những bài đó bằng một optimizer ranking hoặc learning-rate recipe universal.

## Backpropagation

| Bài mới | Nội dung bổ sung | Bằng chứng học tập |
|---|---|---|
| BP1 — Graph và seeds | Fan-out accumulation, adjoints, VJP/JVP/mode selection, temporal truncation, saved values và cost scope | Tính graph gradient44/stopped32, VJP seeds và BPTT full/truncated paths |
| BP2 — Tensor rules | Affine VJP, broadcast/reduction axes, softmax coupling và structured/shared Parameters | Tính dX/dW/db, sum/mean factors và derivative theo shared scalar |
| BP3 — Autograd state | Leaf/non-leaf/storage, backward/grad, freeze/detach/modes, retain/create, invalid ops và checkpoint replay | Giữ input gradient qua frozen weights, phân loại missing `.grad`, tính HVP và nêu replay contract |

Các bài nằm sau F5, trước nhóm Norm mới. Labs chỉ là analytic/finite records, không là một engine autograd hay kết quả quan sát trên PyTorch thực. BPTT qua differentiable dynamics được phân biệt với score-function gradient qua environment hộp đen.

## Normalization

| Bài mới | Nội dung bổ sung | Bằng chứng học tập |
|---|---|---|
| NM1 — Axes và state | BN/LN/group reductions, biased/unbiased estimators, running buffers, modes/masks/causality | Tính buffer mean0,2/var1,1; chứng minh split BN forward khác full batch |
| NM2 — Norm backward | LN/RMS/BN VJPs, affine reductions, epsilon và degenerate groups | Suy mean/denominator paths; tính LN VJP0 với ε0 và ±3/16 với ε3 |
| NM3 — Init và geometry | ReLU second moment/variance, fan/layout/std, dropout/residual và scale-invariant optimization | Tính ReLU mean½/second½/variance¼ và relative step khác khi scale weights |

Norm không tự là probability normalization, không chứng minh mọi feature độc lập hoặc mọi gradient bounded. Axes, epsilon, affine sharing và current/running statistics là phần của function được học.

## Chỉnh sửa và liên kết bài cũ

Có **37 field/object edits có old-value guards**: F4 có 16, F5 có 16, P2 có 5. Đây là số trường/đối tượng được cập nhật, không phải 37 lỗi toán học độc lập.

- F4: giới hạn learning-rate bound ở SPD quadratic; tách momentum sum/EMA, raw second moment khỏi variance/Hessian, moment correction khỏi gradient unbiasedness; scope SGD L2 equivalence, schedule clocks và optimizer memory. Bỏ claims optimizer/recipe tốt nhất vô điều kiện.
- F5: scope reverse-mode/cost heuristics; sửa ReLU variance-versus-second-moment wording; làm rõ axes/epsilon/affine/state và LN/RMS khác nhau; residual identity term không bảo đảm total gradient.
- P2: tách graph recording/gradient storage/optimizer ownership, reset theo effective-step boundary, None/zero, eval/no_grad và model persistent buffers.

Crosslinks nối các nhánh mới với P2, S3, TF2/TF3, SF3/SF4, EM1, CA2, roadmap và resources. Mapping video Nathan Lambert được giữ nguyên. [Audit matrix](../curriculum_data/optimization_backprop_norm_v5/audit_matrix.json) ghi prior coverage và learner evidence.

## Nguồn đối chiếu

Đã đọc selected passages của [Adam Algorithm1/§2–3](https://arxiv.org/pdf/1412.6980v9), [AdamW §2](https://arxiv.org/html/1711.05101v3), [BatchNorm §3](https://proceedings.mlr.press/v37/ioffe15.pdf), [LayerNorm §3/§5](https://arxiv.org/html/1607.06450v1), [RMSNorm §4](https://arxiv.org/html/1910.07467v1), [He §2.2](https://arxiv.org/html/1502.01852v1) và [Glorot §4.2](https://proceedings.mlr.press/v9/glorot10a/glorot10a.pdf). Backtracking dùng selected passage §9.2 trong [Boyd–Vandenberghe](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf). Numeric fixtures/VJPs là phần tự suy theo assumptions, không tái lập benchmarks hoặc nhận kết quả chuẩn thành novelty.

API semantics đối chiếu [PyTorch 2.15 autograd](https://docs.pytorch.org/docs/2.15/notes/autograd.html), [grad](https://docs.pytorch.org/docs/2.15/generated/torch.autograd.grad.html), [zero_grad](https://docs.pytorch.org/docs/2.15/generated/torch.optim.Optimizer.zero_grad.html), [AMP](https://docs.pytorch.org/docs/2.15/notes/amp_examples.html), [DDP](https://docs.pytorch.org/docs/2.15/notes/ddp.html), [BatchNorm](https://docs.pytorch.org/docs/2.15/generated/torch.nn.BatchNorm1d.html) và các versioned pages được liệt kê trong [source review](../curriculum_data/optimization_backprop_norm_v5/source_review.json). [API contracts](../curriculum_data/optimization_backprop_norm_v5/api_contracts.json) ghi scope; không là dependency lock hoặc audit mọi source branch/backend.

## Inventory và trạng thái kiểm tra

- **9 bài, 9 lab CPU, 36 quiz, 27 prompt Learning Studio mới**. Mỗi bài có mục tiêu, điều kiện tiên quyết, giải thích, phép suy/ví dụ tính tay và nguồn. Teaching prose có **802–911 từ/bài mới**, không tính code/quiz/nguồn; độ dài là tín hiệu rà soát, không là chứng nhận correctness.
- [Inventory](../curriculum_data/optimization_backprop_norm_v5/inventory.json): **202 mục điều hướng, 200 trang nội dung, 198 bài có quiz; 226 code examples, 28 GPU scripts và 100 standalone labs** toàn repo. CSV/ledger/progress/count expectations đã đồng bộ.
- [Chín labs](../labs/optimization_backprop_norm_v5/README.md) chỉ dùng standard library, supplied gradients và finite formulas; không cài dependencies mới hoặc import PyTorch.

Đã build HTML, parse Python/JSON, kiểm cú pháp inline JavaScript bằng `node --check` và diff whitespace. Không thực thi inline JavaScript, lab bodies, test runner, AMP/DDP, norm/optimizer library hoặc model training. Phạm vi này chưa xác nhận browser/KaTeX rendering, numerical lab outputs, backend parity, runtime/memory/quality/learning outcomes. [Release status và HTML hash](../curriculum_data/optimization_backprop_norm_v5/release_status.json); các báo cáo PASS cũ giữ scope snapshot gốc.
