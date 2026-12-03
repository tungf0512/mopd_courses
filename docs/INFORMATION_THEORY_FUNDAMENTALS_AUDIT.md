# Rà soát Information Theory, Entropy, Cross-Entropy và KL Divergence — 03/12/2026

Snapshot: `v5-information-theory-2026-12-03`. Baseline: commit `6aec6ab`, 218 mục điều hướng, 216 trang nội dung và214 bài có quiz. Đợt này bổ sung chín bài sau F2, sửa các phát biểu thiếu điều kiện và build HTML. **Không chạy test, lab, embedded Python, inline JavaScript, model, Monte Carlo hoặc training** theo yêu cầu.

F2 đã có surprisal/entropy/CE/MLE/Gibbs và KL estimators; chương KL đã có directions/projection intuition; KD1/PG4 có fixed-target gradients, support và estimator graphs; PB3 có differential entropy; RM3 có ensemble mixture information. Audit ghi nhận coverage ấy, rồi bổ sung các chuỗi giải thích giữa coding, joint laws, objectives, support/geometry và measurement. [Audit matrix](../curriculum_data/information_theory_v5/audit_matrix.json) ghi prior coverage, gap và learner evidence từng bài.

## Information Theory

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| IT1 — Coding | Surprisal/units, entropy bounds, prefix codes/Kraft, integer lengths và ideal/asymptotic cost | Tính entropy1,5bits, Kraft1; phân biệt uniform ideal cost với fixed2bit code |
| IT2 — Dependence | Joint/conditional entropy, chain rules, MI/CMI, conditioning averages, Markov/DPI và sufficiency | Tính copy/XOR/rare-group; chỉ ra khi conditioning MI tăng và khi side inputs phá DPI |

Coding/entropy được đối chiếu [MIT6.441 chapter1](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/2243edffb30f57181ed97dcb77691580_MIT6_441S16_chapter_1.pdf) và [chapter6](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/67d8e68cd8fda55366e3f9f0a9465c17_MIT6_441S16_chapter_6.pdf). MI/CMI/processing theo [chapter2](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf). Các joint tables và coding fixtures là phép suy hữu hạn riêng, không là estimator experiments. Information dependence không được diễn giải thành causal effect hoặc semantic correctness.

## Entropy

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| IT7 — Continuous information | Reference measure, differential entropy/units, precision/quantization, Gaussian KL, maximum-entropy constraints và singular cases | Tính h=−ln2, bin entropyln4, GaussianKL≈0,443147 và common-scale invariance |
| IT8 — Sequences | Entropy/KL chain rules, prefix occupancy, action/prefix/prompt randomness, EOS/caps, length reductions và entropy rate | So direct jointKL≈0,238693 với correct conditional sum; giải repeated-bit rate0 dù marginal entropyln2 |
| IT9 — Measurement | Exact/sampled/histogram/mixture quantities, plug-in bias, support/smoothing, log-space/API reductions và update-dependent entropy | Liệt kê n2 coin bias0,5bit, mixture gapln2, denominators và opposite logit entropy rates |

IT7 mở rộng PB3 bằng precision/coding và analytic Gaussian fixtures; không dùng discrete-entropy intuition cho exact real values. IT8 bổ sung phép tính joint table vào các distinctions đã có ở SD1/MR2/KD1/PG4, đồng thời nêu stationary finite-alphabet scope của [entropy rate, MIT chapter5](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/b208f091f76052d60eda895dc8d13e97_MIT6_441S16_chapter_5.pdf).

[Paninski](https://www.cns.nyu.edu/pub/lcv/paninski-infoEst-2003.pdf) cung cấp finite-data estimation framing; fair-coin enumeration và concavity argument là phép suy riêng. [Cui et al. §2.6/3](https://arxiv.org/html/2505.22617v1) được đọc để phân biệt empirical entropy/reward fits, actual logits displacement và PG/NPG settings. Entropy change được viết ở fixed state là first-order −Cov(logp,Δz), không thay Δz bằng ηA cho mọi optimizer hoặc bỏ state-visitation changes.

## Cross-Entropy

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| IT3 — Proper log-loss | Population/empirical risk, proper scores, entropy floor, fixed/learned targets, target mass, logistic/BCE/categorical events, smoothing và reduction | Tính H≈0,562335, CE≈0,693147, KL≈0,130812; suy mass*q−target và improper-linear-score counterexample |

[Logarithmic proper score, Gneiting & Raftery](https://sites.stat.washington.edu/raftery/Research/PDF/Gneiting2007jasa.pdf) hỗ trợ expected-objective interpretation. Bài không suy population calibration hoặc model quality từ finite training loss. CE và forward KL có cùng prediction gradient khi entropy target là constant theo variables đang học; self-target graph là counterexample được giải riêng.

## KL Divergence

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| IT4 — Relative entropy | Support-aware Jensen, zero conventions, countable integrability, likelihood ratios, asymmetry, TV/Pinsker/event bounds và processing | Chỉ ra Σ_support(p)q có thể<1; tính negative terms/infinite reverseKL và scope absolute-event bounds |
| IT5 — Divergences/geometry | Weighted JS/mixture MI, square-root metric, endpoint scale, f generators, Hellinger/χ² và local Fisher/singular parameterization | Tính disjointJSln2, scaled limits và Bernoulli2δ²; phân biệt smooth local geometry với TV/global properties |
| IT6 — Variational view | Exponential tilt, Donsker–Varadhan/Gibbs, max-entropy constraints, reward-KL, ELBO/prior/posterior và ideal EM bound | Tính partition2, evidence0,5, ELBO−0,916291 và posterior gap≈0,223144 |

Support/processing/Pinsker và generators đối chiếu [f-divergence notes](https://people.lids.mit.edu/yp/homepage/data/LN_fdiv.pdf); Fisher/local regularity theo [MIT chapter4](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/62759bed38f742cf4ed72f344ba40a3e_MIT6_441S16_chapter_4.pdf). Course ghi rõ factor1/2 trong convention Hellinger riêng. [Endres & Schindelin](https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/1591/Endres2003-IEEETransInfTheory49-NewMetric.pdf?sequence=1) dùng squared distance bằng2×symmetricJS; statement về √JS được map normalization rõ.

Variational characterization theo [MIT chapter3 §3.3](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/486b7d83cc428acf75b74323ecafcc11_MIT6_441S16_chapter_3.pdf); evidence/ELBO/posterior identity theo [Blei et al. equations11–14](https://arxiv.org/pdf/1601.00670). Những identities population/exact-expectation không được trình bày như finite-sample bounds hoặc global-optimization guarantees cho neural models.

## Sửa bài cũ và API contracts

Có **35 field/object edits với old-value guards**: F2 có13, KL có13, U4 có9. Một edit có thể thay cả math/quiz/code object, không có nghĩa35 lỗi toán độc lập.

- F2: sửa Jensen proof theo support p, tách ideal coding cost với integer code length, làm rõ fixed-target CE/KL, Gaussian MSE assumptions, k3 support và countable-space integrability. Helper entropy/CE/KL dùng zero conventions và PMF validation thay vì sinh0log0 NaN.
- KL: scope mode-covering/seeking, bỏ analogy gán quality tốt/xấu theo direction; không coi teacher low probability là factual impossibility. Helper bỏ epsilon làm đổi quantity; phân biệt full action sum với prefix expectation, weighted-JS endpoints/smooth local geometry, PPO clipping với hard trust-region guarantee và KL diagnostic với universal forgetting measure.
- U4: scope empirical R/entropy fit, thay covariance theo advantage tổng quát bằng actual logit-displacement form; minh họa hai hướng update cho entropy tăng/giảm và uniform first-order0. Source loop z+=ηA được giữ như declared toy, không gọi nó là mọi vanillaPG/Adam update hoặc kết quả đã chạy.

Roadmap/resources và F2/KL/U4/PB3/KD1/PG4/RM3/SF1/SD1/SD8/CL2/HF3 có crosslinks. Video mapping giữ15 videos,43 mapped lessons và48 placements. Registration stage mới chạy sau Sampling/Decoding, trước `LEARNING_IDS`; IDs cũ được giữ.

Đã đối chiếu [CrossEntropyLoss2.15](https://docs.pytorch.org/docs/2.15/generated/torch.nn.CrossEntropyLoss.html), [KLDivLoss2.15](https://docs.pytorch.org/docs/2.15/generated/torch.nn.KLDivLoss.html) và [log_softmax2.15](https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.log_softmax.html). API input/target/log representation, layout và mean/batchmean/valid-token denominators được phân biệt. Không import hoặc gọi PyTorch. [API contracts](../curriculum_data/information_theory_v5/api_contracts.json) và [source review](../curriculum_data/information_theory_v5/source_review.json) ghi passages/domains/normalization và giới hạn cụ thể.

## Inventory và phạm vi kiểm tra

- **227 mục điều hướng, 225 trang nội dung, 223 bài có quiz; 251 embedded code examples, 28 GPU scripts và125 standalone labs** toàn repo.
- Chín bài mới có **807–858 instructional words/bài**, không tính code, quiz, references, headings, meaning hoặc summary theo bộ đếm authoring. Độ dài là tín hiệu review, không chứng nhận completeness/accuracy.
- Thêm **9 lab CPU, 36 câu quiz, 27 prompt Learning Studio**. [Lab guide](../labs/information_theory_v5/README.md) nêu finite sums/analytic domains; không cài dependencies mới.
- Build HTML thành công; parse cú pháp14 Python files, bốn corrected embedded Python source strings và7 JSON files trước release record. Một inline script qua `node --check`; new links/IDs/quiz indices được đối chiếu trong authoring catalogue; diff whitespace được kiểm tra.

**Không chạy test suite, lab bodies, embedded Python, inline JavaScript, browser/KaTeX rendering, Torch/autograd/optimizer, model/sampler, Monte Carlo, training hoặc benchmark.** Vì vậy chưa xác nhận numerical lab outputs, runtime/backend parity, measured quality hoặc learning outcomes. Các kết quả PASS cũ giữ scope snapshot gốc. [Inventory](../curriculum_data/information_theory_v5/inventory.json) và [release status/HTML hash](../curriculum_data/information_theory_v5/release_status.json) ghi evidence hiện tại.
