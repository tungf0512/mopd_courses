# Rà soát nền tảng World Models W1–W6

Snapshot **12/12/2026** làm sâu cả sáu bài hiện có, không thêm lesson ID. Các chủ đề còn thiếu được tích hợp vào chính W1–W6 để người học theo mạch từ model contract tới control/evaluation.

| Bài | Trọng tâm bổ sung |
|---|---|
| W1 | State/observation/history/belief, Markov sufficiency, transition/reward/termination/time contract, conditional versus causal dynamics, one-step/open-loop validation, uncertainty decomposition, MPC tail và PETS/MBPO/TD-MPC2 |
| W2 | Posterior filtering/prior imagination, sequence resets/burn-in, model likelihood/ELBO, KL balancing/free nats theo gradient/reduction, V1/V2/V3 actor estimators, continuation/λ-return, symlog/two-hot/decoding |
| W3 | Root information, h/g/f và unroll targets, MCTS backup/edge statistics/player perspective, prior/count/temperature, relative value equivalence, search bias, reanalysis provenance và evaluation budgets |
| W4 | Conditional policy khác simulator, achieved RTG/desired budget, causal action-head visibility, padding/loss masks, sampling weights, luck counterexample, stitching assumptions và task-cap/extrapolation protocol |
| W5 | Grounded policy/control interface, action units/frames/rates/controller, quantization/multimodality, prediction/execution horizons, cross-embodiment data weighting, DAgger access, sim/model gaps và cost-quality evaluation |
| W6 | Scope của PhyWorld, observability/hidden variables, mechanics assumptions/invariants, tracker/numerical errors, paired interventions, joint-support splits, stochastic metrics và control relevance |

## Sửa những diễn giải có thể gây hiểu nhầm

W1 không còn dùng coefficient perturbation hoặc một sample error curve như định luật sai số tăng 40 lần. Phân biệt decoder để xem giấc mơ với latent controller không cần giải mã pixels mỗi step. Ensemble/short horizon không được gọi là universal cure.

W2 tách analytic dynamics gradients của continuous-control V1 khỏi REINFORCE trong bản V3 arXiv v2 được trích. Posterior dùng cả khi filtering lúc deployment, không chỉ train. Symlog là khả nghịch, không giữ nguyên mọi giá trị nhỏ; two-hot support/decoder phải đọc theo version. GPU snippet được ghi rõ là pedagogical Gaussian RSSM; sửa free-nats clamp theo sample trước reduction và freeze critic weights trong actor update nhưng giữ input gradients. Chưa thực thi snippet.

W3 làm rõ MuZero vẫn nhận real feedback và legal actions tại root cho board games. Approximate task-oriented losses không chứng nhận exact value equivalence ở mọi policy/task. Root-bandit pUCT toy có supplied noisy evaluator, chưa là learned-tree implementation hoặc bằng chứng search luôn cải thiện true return.

W4 loại cách suy rằng return input bằng guaranteed expected value, hoặc DT luôn bị chặn bởi maximum training return. CartPole cap 500 được tách khỏi dataset-return range. Action prediction position phải được xét cùng causal mask để tránh label leakage.

W5 tách action representation, chunk horizon và distribution family; chúng có thể phối hợp. Bỏ cách đồng nhất action tokens với giữ nguyên mọi VLM capability, chunk với bảo đảm smoothness, và LLM FLOPs với whole-robot latency/energy.

W6 giữ findings của PhyWorld trong tested models/scales/splits; không coi case-based evidence là exact KNN mechanism của mọi network hoặc universal limit của video/RLVR. Mỗi invariant phải có system boundary, units và collision/force assumptions đúng.

Sửa **135 trường có old-value guards** và **16 nhãn/chú giải visualization có exact-text guards**. Các curves horizon/DT/PhyWorld và early-exit thresholds được ghi là constructions giả định, không giả làm experimental measurements.

## Nội dung và hoạt động học

| Bài | Số từ giải thích trước → sau | Tổng câu quiz sau cập nhật |
|---|---:|---:|
| W1 | 971 → 2100 | 9 |
| W2 | 1282 → 2006 | 10 |
| W3 | 1078 → 1762 | 10 |
| W4 | 996 → 1660 | 10 |
| W5 | 1055 → 1929 | 9 |
| W6 | 907 → 1665 | 9 |

Số từ chỉ để theo dõi độ sâu biên soạn, không là chứng nhận tính đúng hoặc learning gains. Có **33 câu quiz cũ được viết lại**, **24 câu mới**, **18 studio prompts được cập nhật** và **6 worksheets standard-library**. Mỗi bài vẫn có khối tương tác sẵn; lời nối được chỉnh cho đúng scope. Summary/nguồn/quiz được đặt sau toàn bộ phần giải thích.

Worksheets ở `labs/world_models_v5/`: `belief_uncertainty_mpc.py`, `rssm_losses_returns.py`, `search_backup_targets.py`, `conditional_policy_contract.py`, `action_control_contract.py`, `physics_probe_contract.py`. Chúng tính các finite examples đã nêu assumptions; không gọi robot, learned model hoặc simulator.

## Nguồn và giới hạn kiểm tra

Đối chiếu nguồn chính của [World Models](https://worldmodels.github.io/), [PlaNet](https://planetrl.github.io/), [DreamerV1](https://arxiv.org/html/1912.01603v3), [DreamerV2](https://arxiv.org/html/2010.02193v3), [DreamerV3 v2](https://arxiv.org/html/2301.04104v2), [MuZero](https://arxiv.org/html/1911.08265v2), [Value Equivalence](https://arxiv.org/html/2011.03506v1), [DT](https://arxiv.org/html/2106.01345v2), [RCSL](https://arxiv.org/html/2206.01079v3), [OpenVLA](https://github.com/openvla/openvla), [DeeR-VLA](https://arxiv.org/html/2411.02359v1) và [PhyWorld](https://arxiv.org/html/2411.02385v2). Danh sách đầy đủ và passages/access limits ở `curriculum_data/world_models_v5/source_review.json`; không phải full-source audit mọi linked implementation.

Nature full text và TD-MPC2 HTML v3 không truy cập được qua công cụ; dùng author metadata và versioned arXiv phù hợp. Gumbel OpenReview bị browser challenge; chỉ xem indexed primary-PDF excerpts, không khẳng định đã rà full theorem proof.

Đã build HTML và kiểm tĩnh: Python/embedded GPU source parse, inline JavaScript syntax, payload/stage order, lesson/heading IDs, quiz answer indices, internal links và inventories. Catalogue chỉ thay W1–W6. Không chạy pytest, worksheets, GPU/model training, simulator, browser rendering hoặc GitHub Pages. Không có training logs/benchmark reproduction mới từ đợt này.

Snapshot hiện có **272 navigation entries, 270 trang nội dung, 268 bài có quiz, 317 Python examples nhúng, 28 GPU scripts, 195 standalone Python labs và 282 khối tương tác**. Không thay progress IDs.

Nguồn authoring ở `curriculum_data/world_models_v5/`; stage `source_and_tests/world_models_v5.py` chạy sau interactive registration và trước `LEARNING_IDS`. Cách này giữ nguyên positional guards của interactive stage; world-model corrections có guards riêng trên effective catalogue sau stage ấy. Build đọc và nhúng code, không thực thi worksheet/model.
