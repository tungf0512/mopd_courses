# MOPD Research Edition v5 — Learning Science

## Những gì đã đổi so với v4

- Giữ các bài học AI/RL, Learning Studio v4, quiz, visualizations và GPU Labs.
- Thêm chương **LS — Learning Science for AI Researchers**, gồm 12 phần lớn, case study phương pháp giảng dạy, 5 quiz và 12 nguồn trực tiếp trong website.
- Website hiện có **343 mục điều hướng**, gồm **341 trang nội dung** và hai mục chào mừng/glossary; các trang nội dung được cấu hình dùng Preflight, Scaffolding, Pause & Predict, Learning Studio v4 và Delayed Review.
- **Guided / Mixed / Independent:** mỗi mức làm hiện phần hướng dẫn phù hợp, trích từ learning objectives và đoạn giải thích của chính bài học.
- **Spaced Review Hub:** nhắc các bài đã được đặt lịch 1–3–7–14–30 ngày (heuristic), ghi lại các vòng thực hành và xuất JSON.
- **Metacognitive calibration:** lưu dự đoán ban đầu và độ tự tin tự báo cáo để so sánh về sau.
- **Interleaving:** câu hỏi so sánh bài hiện tại với một bài có liên hệ. Không xem một câu hỏi so sánh tự viết là kiểm định thành thạo.
- Bổ sung chú giải rằng tiến độ quiz không phải chứng nhận mastery.

## Bổ sung nền tảng RL — 01/12/2026

- Thêm 10 bài R5–R14: bandits/UCB/Thompson, DP/GPI, MC/TD/n-step/traces,
  tabular control, DQN/Double DQN, actor–critic/GAE, continuous control/TD3/SAC,
  POMDP, reward shaping và RL evaluation/IS.
- Mỗi bài có ví dụ NumPy có numerical assertions, 3 quiz và Learning Studio theo chủ đề.
- Bộ đếm hiện dùng 339 bài có quiz sau khi đăng ký đầy đủ chương; đã bao gồm HS/LS, MT1–MT6, O1–O9, R1–R17, VR1–VR6, HF1–HF7, KD1–KD6, PG1–PG5, DP1–DP5, IP1–IP2, SP1–SP2, KT1–KT2, RM1–RM6, TF1–TF3, SF1–SF4, TK1–TK3, EM1–EM3, LA1–LA3, PB1–PB3, CA1–CA3, OP1–OP3, BP1–BP3, NM1–NM3, AT1–AT3, PE1–PE2, KV1–KV3, SD1–SD8, IT1–IT9, MC1, ST1, LM1–LM2, GR1–GR3, OD1–OD3, KL1–KL3, TM1–TM3, MI1–MI3, CS1–CS2, NE1–NE2, DS1–DS2, KC1–KC3, SY1–SY2, RF1–RF2 và 71 bài liệt kê trong [ENRICHMENT_V5.md](ENRICHMENT_V5.md).
- Xem [bản rà soát và danh mục nguồn gốc](RL_FUNDAMENTALS_AUDIT.md),
  [cách build/test local](LOCAL_DEVELOPMENT.md).

## Rà soát nội dung toàn khóa — 01/12/2026

Đã đọc 125 trang, bổ sung/viết lại 69 bài, sửa nội dung khoa học và 19 mục glossary. Có kiểm tra độ đầy đủ cho 123 bài kiến thức, thực thi toàn bộ ví dụ Python và render công thức bằng KaTeX thật. Xem [phạm vi, bằng chứng và giới hạn rà soát](COURSE_CONTENT_REVIEW.md).

## Nâng cấp thực hành từ kế hoạch

Đã thêm B7/CL1–CL3, mở rộng42 trang,12 lab reference CPU,8 đề cơ chế, hai chuỗi source walkthrough và ba project starter. Snapshot sau đợt này có129 trang/127 bài có quiz. Theo yêu cầu người dùng, không chạy test suite hoặc lab trong lượt nâng cấp này; các kết quả PASS dưới đây chỉ thuộc snapshot trước. Xem [chi tiết và trạng thái](V5_IMPLEMENTATION_UPDATE.md).

## RLVR và video RLHF — 02/12/2026

Thêm VR1–VR6 với objective, verifier, recipe/dữ liệu, estimator, rollout/DAPO và evaluation/capstone. Có 6 lab CPU, 24 quiz và 18 prompt Learning Studio mới. Gắn 14 bài giảng chính cùng Q&A đính chính của Nathan Lambert theo chủ đề vào29 bài, kèm mục tiêu xem và câu hỏi truy hồi. Inventory mới135 trang/133 bài có quiz. Đã build và kiểm cú pháp; chưa chạy suite/lab hoặc xác nhận playback của từng video. [Báo cáo](RLVR_RLHF_UPDATE.md) · [Video guide](NATHAN_LAMBERT_VIDEO_GUIDE.md).

## Nền tảng RLHF — 02/12/2026

Đã bổ sung **HF1–HF7 — Nền tảng RLHF**: preference data/người chấm, reward modeling/calibration, KL objective, token PPO batch, selection/optimization, RLAIF/Constitutional AI và evaluation. Có7 lab CPU,28 quiz,21 prompt mới cùng38 chỉnh sửa trong4 bài cũ. [Báo cáo và giới hạn kiểm tra](RLHF_FUNDAMENTALS_AUDIT.md). Không chạy test hoặc lab cho snapshot này.

## Nền tảng distillation, OPD/MOPD — 02/12/2026

Thêm **KD1–KD6** về soft targets/temperature, OPD gradients và sparse losses, arithmetic/geometric teacher pooling, hợp đồng chấm rollout, capacity và transfer. Có **5 lab CPU, 20 câu quiz, 15 prompt** và 75 chỉnh sửa có guard trong OPD/MOPD cùng các mục nguồn liên quan. Snapshot đợt này có 147 trang nội dung/145 bài có quiz; video được gắn vào 38 bài. Đã build và kiểm cú pháp, không chạy test/lab. [Báo cáo và nguồn đối chiếu](DISTILLATION_FUNDAMENTALS_AUDIT.md).

## Nền tảng PPO/GRPO — 03/12/2026

Thêm **PG1–PG5** về performance difference/local surrogate, clipping và lịch optimizer steps, variance/group baselines, KL value so với gradient, length/prompt/distributed weighting. Có **5 lab CPU, 20 câu quiz, 15 prompt** và 64 chỉnh sửa có guard trong các bài liên quan. Snapshot đợt này có 152 trang nội dung/150 bài có quiz, 178 code examples và 52 labs; video gắn vào 41 bài. Đã build và kiểm cú pháp; không chạy test/lab. [Báo cáo và nguồn đối chiếu](PPO_GRPO_FUNDAMENTALS_AUDIT.md).

## Nền tảng DPO — 03/12/2026

Thêm **DP1–DP5** về reward-policy-preference map, gradient/β, pair scoring/reference contract, offline identifiability và label noise/evaluation. Có **5 lab CPU, 20 câu quiz, 15 prompt**, 21 lesson-field corrections trong S6 và 3 widget text corrections có guard; pin TRL source để đọc adapters/masks/loss branches. Snapshot DPO có 157 trang nội dung/155 bài có quiz, 183 code examples và 57 labs; video gắn vào 43 bài. Đã build và kiểm cú pháp, không chạy test/lab/trainer. [Báo cáo và phạm vi xác minh](DPO_FUNDAMENTALS_AUDIT.md).

## Bắt đầu

1. Mở `mopd-course-research-edition-v5-learning-science.html` bằng trình duyệt hiện đại. Các thư viện ngoài (fonts, KaTeX) cần mạng để tải lần đầu; text content hoạt động kể cả khi thiếu font.
2. Vào **HS → LS Learning Science** để đọc cơ sở phương pháp.
3. Mở một bài như **GRPO** hoặc **MR15 — RLCR**. Chọn Guided/Mixed/Independent tùy mức hiểu.
4. Mở **Preflight** và thử viết những gì đã biết, chọn confidence, lưu baseline.
5. Đọc bài; mở **Pause & Predict** trước phần tiếp theo. Dùng scaffolding khi thiếu kiến thức nền.
6. Cuối bài làm **Learning Studio** v4 và **Delayed Review**; thử tự nhắc trước khi mở rubric.
7. Lịch ôn xuất hiện trong sidebar **Ôn tập**. Từ Review Hub có thể xuất toàn bộ ghi chú v4 và lịch ôn v5.

## Kiểm tra của snapshot trước nâng cấp thực hành

Các kết quả trong phần này thuộc bản125 trang, không xác nhận bản157 trang hiện tại.

- JavaScript toàn trang được biên dịch kiểm tra cú pháp qua Node `vm.Script`: PASS.
- Headless Chromium: 127 mục menu, kiểm tra 125/125 bài có thể tạo Preflight, Scaffolding, Pause và Review: PASS.
- Các trang đại diện LS, GRPO, MOPD, MR14 mở được, không có lỗi JavaScript: PASS.
- Desktop/mobile: lưu baseline, đổi mode, tạo vòng ôn, xuất JSON và đọc lại localStorage thật qua reload/persistent Chromium profile: PASS.
- Mobile 390px: mở MR15 và xác nhận không tràn ngang, JS error=0: PASS.
- Suite local sau rà soát: 58 test PASS, 2 test KaTeX skip có chủ đích khi chặn CDN. Lượt CDN thật và kết quả chi tiết được ghi tại `test-results/v5/REPORT.md`.
- Phạm vi chưa kiểm thử: backend đăng nhập/đồng bộ thực tế và huấn luyện các GPU Labs trên B300/8 GPU.

## Lưu ý khoa học

- Practice testing và spacing có evidence tổng quát mạnh hơn nhiều hoạt động ghi chép thụ động; hiệu quả của từng bài và lịch ôn trên site chưa được thử nghiệm thực địa.
- Lịch cách quãng, rubric, chế độ hướng dẫn là **implementation heuristics**, không phải thuật toán tự đo năng lực.
- Self-assessment không xác minh câu trả lời tự do; muốn kiểm định tác dụng giáo dục phải đo delayed retention và novel transfer so với nhóm đối chứng.

Đọc thêm `LEARNING_SCIENCE_v5_RESEARCH_NOTES.md` để xem bảng nguồn → quyết định thiết kế, giới hạn, gợi ý experiment design và danh mục 14 nguồn.

## Nền tảng IPO/SimPO/KTO — 03/12/2026

Thêm **IP1–IP2, SP1–SP2, KT1–KT2**: identity expected-win objective và sampled estimator, mean-score margin/length effects, unpaired bounded utility và biased reference-point proxy. Có **6 lab CPU, 24 câu quiz, 18 prompt** cùng 6 field corrections có guard trong S6. Snapshot IPO/SimPO/KTO có 163 trang nội dung/161 bài có quiz, 189 code examples và 63 labs. Đã build/kiểm cú pháp, không chạy test/lab/trainer. [Báo cáo và phạm vi xác minh](IPO_SIMPO_KTO_FUNDAMENTALS_AUDIT.md).

## Nền tảng Reward Modeling — 03/12/2026

Thêm **RM1–RM6**: scalar head/score contract, ranking và tie likelihood, calibration/ensemble uncertainty, selection/optimization pressure, multi-objective units và process/value targets. Có **6 lab CPU, 24 quiz, 18 prompt**, 9 field corrections có guard trong B6/HF2/A4. Snapshot Reward Modeling có 169 trang nội dung/167 bài có quiz, 195 code examples và 69 labs. Đã build/kiểm cú pháp; không chạy test/lab/trainer. [Báo cáo và phạm vi xác minh](REWARD_MODELING_FUNDAMENTALS_AUDIT.md).

## Nền tảng SFT và Transformer — 03/12/2026

Thêm **TF1–TF3 và SF1–SF4** về architectures, attention backward, block/position geometry, conditional MLE, chat supervision, packing/reductions và adapter/evaluation contracts. Có **7 lab CPU, 28 quiz, 21 prompt** và 23 field/object edits có guard, gồm SFT GPU snippet với template/masks/source pin rõ. Snapshot SFT/Transformer có 176 trang nội dung/174 bài có quiz, 202 code examples và 76 labs. Đã build/kiểm cú pháp; không chạy test/lab/trainer/template rendering. [Báo cáo và phạm vi xác minh](SFT_TRANSFORMER_FUNDAMENTALS_AUDIT.md).

## Nền tảng Tokenization và Embedding — 03/12/2026

Thêm **TK1–TK3 và EM1–EM3**: Unicode/normalization/pipeline, weighted BPE/rank inference/WordPiece, Unigram/token-text likelihood, lookup/head gradients/vocabulary, Skip-gram/SGNS/geometry và sentence pooling/contrastive/retrieval. Có **6 lab CPU, 24 quiz, 18 prompt** cùng 12 field/object edits có guard trong B2. Snapshot Tokenization/Embedding có 182 trang nội dung/180 bài có quiz, 208 code examples và 82 labs. Đã build/kiểm cú pháp; không chạy test/lab/tokenizer/model. [Báo cáo và nguồn đối chiếu](TOKENIZATION_EMBEDDING_FUNDAMENTALS_AUDIT.md).

## Nền tảng Linear Algebra, Probability và Calculus — 03/12/2026

Thêm **LA1–LA3, PB1–PB3, CA1–CA3**: spaces/basis/rank–nullity, projection/QR/pseudoinverse/ridge, SVD/PCA/conditioning; events/conditioning, moments/estimators, densities/transforms; limits/FTC, curvature/constraints và expectation derivatives. Có **9 lab CPU, 36 quiz, 27 prompt**, 38 field/object edits có guard trong B1/F1/F3/M2. Snapshot toán học có 191 trang nội dung/189 bài có quiz, 217 code examples và 91 labs. Đã build/kiểm cú pháp; không chạy test/lab/browser hoặc training. [Audit và nguồn đối chiếu](MATH_FOUNDATIONS_AUDIT.md).

## Nền tảng Optimization, Backpropagation và Normalization — 03/12/2026

Thêm **OP1–OP3, BP1–BP3, NM1–NM3**: momentum/preconditioning/line search, adaptive state/decay/effective steps; shared graph/tensor VJPs/autograd state; norm axes/running statistics/VJP và initialization geometry. Có **9 lab CPU, 36 quiz, 27 prompt**, 37 field/object edits có guard trong F4/F5/P2. Snapshot OP/BP/NM có 200 trang nội dung/198 bài có quiz, 226 code examples và 100 labs. Đã build/kiểm cú pháp; không chạy test/lab/browser, PyTorch/AMP/DDP hoặc training. [Audit và nguồn đối chiếu](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md).

## Nền tảng Attention, Positional Encoding và KV Cache — 03/12/2026

Thêm **AT1–AT3, PE1–PE2, KV1–KV3** về attention operator/head/mask/online softmax; absolute/sinusoidal/bias/ALiBi và rotary coordinates/context; causal cache lifecycle, payload/pages/sharing/beam và invalidation/windows/rollback. Có **8 lab CPU, 32 quiz, 24 prompt**, 27 field/object edits có guard trong F6/F7/S2/P3. Snapshot AT/PE/KV có **208 trang nội dung/206 bài có quiz, 234 code examples, 28 GPU scripts và 108 labs**. Đã build/kiểm cú pháp; không chạy test/lab/browser/model/kernel. [Audit và nguồn đối chiếu](ATTENTION_POSITION_CACHE_FUNDAMENTALS_AUDIT.md).

## Nền tảng Sampling và Decoding — 03/12/2026

Thêm **SD1–SD8** về sequence law/EOS/caps, categorical/CDF/Gumbel, temperature/truncation/order, greedy/beam/length objectives, constraints, voting/best-of-N/MBR, exact speculative correction và log-prob/evaluation protocols. Có **8 lab CPU, 32 quiz, 24 prompt**, 20 field/object edits có guard trong F8/S2/N6. Snapshot SD có **216 trang nội dung/214 bài có quiz, 242 code examples, 28 GPU scripts và 116 labs**. Đã build/kiểm cú pháp; không chạy test/lab/browser/model/sampler hoặc Monte Carlo. [Audit và nguồn đối chiếu](SAMPLING_DECODING_FUNDAMENTALS_AUDIT.md).

## Nền tảng Information Theory, Entropy, Cross-Entropy và KL — 03/12/2026

Thêm **IT1–IT9** về coding/units, joint/conditional entropy/MI, proper log-loss/targets, support/Gibbs/TV, JS/f-divergence/Fisher, variational/Gibbs/ELBO, differential entropy/precision, sequence occupancy/rate và estimation/numerics/API/dynamics. Có **9 lab CPU, 36 quiz, 27 prompt**, 35 field/object edits có guard trong F2/KL/U4. Snapshot mới có **225 trang nội dung/223 bài có quiz, 251 code examples, 28 GPU scripts và 125 labs**. Đã build/kiểm cú pháp; không chạy test/lab/browser/Torch/Monte Carlo hoặc training. [Audit và nguồn đối chiếu](INFORMATION_THEORY_FUNDAMENTALS_AUDIT.md).

## Paper study BinaryOPD/C-MOPD · 2026-12-04

Thêm **KD6** sau MOPD: fixed-prefix gradients, sign rewards, high-disagreement ablations, C-MOPD veto, reported results và limitations; 14 quiz, 3 studio prompts, một lab. Snapshot KD6 có **226 trang nội dung/224 bài có quiz, 252 code examples và 126 labs**. Đã build và kiểm cú pháp; chưa chạy test/lab/browser hoặc reproduction. [Báo cáo bài học](KL_FREE_OPD_PAPER_LESSON.md).

KD6 đã được làm sâu với năm worked examples, occupancy counterexample, pseudocode, ablation/baseline analysis và các bài bắt lỗi có lời giải; xem báo cáo KD6 để biết phạm vi.

## Rà soát Chương 1 · 2026-12-09

Mở rộng 26 trong 81 bài được rà, bổ sung MC1, ST1 và LM1–LM2. Bản này có 230 trang nội dung, 228 bài có quiz, 256 ví dụ Python nhúng và 130 lab Python độc lập. [Báo cáo theo vùng kiến thức](CHAPTER_ONE_FOUNDATIONS_AUDIT.md).

## Rà soát Chương 2 · GRPO

Mở rộng 29 trong 37 bài được rà và bổ sung GR1–GR3. Snapshot này có 233 trang nội dung, 231 bài có quiz, 259 ví dụ Python nhúng và 133 lab độc lập. [Báo cáo theo vùng kiến thức](CHAPTER_TWO_GRPO_AUDIT.md).

## Rà soát Chương 3 · On-Policy Distillation

Mở rộng 26 trong 32 bài được rà và thêm OD1–OD3. Bản này có 236 trang nội dung, 234 bài có quiz, 262 ví dụ Python nhúng và 136 lab độc lập. [Báo cáo và phạm vi kiểm tra](CHAPTER_THREE_OPD_AUDIT.md).

## Rà soát Chương 4 · Forward/Reverse KL

Mở rộng 18 trong 35 bài được rà, thêm KL1–KL3 cùng 18 quiz, 9 studio prompts và 3 lab. Sửa scope của hình tương tác và các giải thích về constrained projection. Snapshot có 239 trang nội dung, 237 bài có quiz, 265 ví dụ Python nhúng và 139 lab độc lập. [Báo cáo và phạm vi kiểm tra](CHAPTER_FOUR_KL_AUDIT.md).

## Rà soát Chương 5 · Train–Inference Mismatch

Mở rộng 16 trong 26 bài được rà, thêm TM1–TM3 cùng 18 quiz, 9 studio prompts và 3 lab. Sửa IcePop indicator/full weight, normalized-ratio examples, selection/baseline/reduction scope và numerical/router diagnostics. Snapshot có 242 trang nội dung, 240 bài có quiz, 268 ví dụ Python nhúng và 142 lab độc lập. [Báo cáo và nguồn đối chiếu](CHAPTER_FIVE_MISMATCH_AUDIT.md).

## Rà soát Chương 6 · Multi-Teacher On-Policy Distillation

Mở rộng 20 trong 31 bài được rà, thêm MI1–MI3 cùng 18 quiz, 9 studio prompts và 3 lab. Sửa scope Self anchors, local objectives, pooling widget và retention/composition metrics. Snapshot có 245 trang nội dung, 243 bài có quiz, 271 ví dụ Python nhúng và 145 lab độc lập. [Báo cáo và nguồn đối chiếu](CHAPTER_SIX_MOPD_AUDIT.md).

## Rà soát Chương 7 · MiMo-V2-Flash và GLM-5

Mở rộng 15 trong 26 bài được rà, thêm CS1–CS2 cùng 12 quiz, 6 studio prompts và 3 lab. Sửa stage/source/evidence contracts, Self snapshot inference, HLE label và causal explanations. Snapshot có 247 trang nội dung, 245 bài có quiz, 274 ví dụ Python nhúng và 148 lab độc lập. [Báo cáo và nguồn đối chiếu](CHAPTER_SEVEN_CASE_STUDIES_AUDIT.md).

## Rà soát Chương 8 · Nemotron-Cascade 2

Làm sâu 15 trong 26 bài thuộc phạm vi chính/liên quan, thêm NE1–NE2 cùng 12 quiz, 6 studio prompts và 3 lab. Sửa Table3 comparator/step labels, teacher provenance, sampled-token surrogate và scope của efficiency/retention claims. Snapshot có 249 trang nội dung, 247 bài có quiz, 277 ví dụ Python nhúng và 151 lab độc lập. Chỉ build HTML và kiểm tĩnh; không chạy suite/labs/browser. [Báo cáo và nguồn đối chiếu](CHAPTER_EIGHT_NEMOTRON_AUDIT.md).

## Rà soát Chương 9 · DeepSeek-V4

Làm sâu 15 trong 28 bài chính/liên quan, thêm DS1–DS2 cùng 12 quiz, 6 studio prompts và 3 lab. Sửa full-vocabulary/precision scope, teacher feature/head contracts và failure-conditioned selection; thay main simulation bằng finite calculation. Snapshot có 251 trang nội dung, 249 bài có quiz, 279 ví dụ Python nhúng và 154 lab độc lập. Chỉ build HTML và kiểm tĩnh; không chạy suite/labs/browser. [Báo cáo và nguồn đối chiếu](CHAPTER_NINE_DEEPSEEK_AUDIT.md).

## Rà soát Chương 10 · Kimi K3

Làm sâu 17 trong 30 bài chính/liên quan, thêm KC1–KC3 cùng 18 quiz, 9 studio prompts và 4 lab. Sửa effort/controller, clipping/gradient và partial-rollout eligibility contracts; main simulation thay bằng normalized finite-gradient calculation. Snapshot có 254 trang nội dung, 252 bài có quiz, 282 ví dụ Python nhúng và 158 lab độc lập. Chỉ build HTML và kiểm tĩnh; không chạy suite/labs/browser. [Báo cáo và nguồn đối chiếu](CHAPTER_TEN_KIMI_AUDIT.md).

## Rà soát Chương 11 · Tổng hợp và kiểm chứng post-training

Làm sâu 14 trong 26 bài chính/liên quan, thêm SY1–SY2 cùng 12 quiz, 6 studio prompts và 3 lab. Bổ sung feedback-first decision map, reward–KL gap identity, practical retention/equivalence và selection/confirmation contracts. Snapshot có 256 trang nội dung, 254 bài có quiz, 284 ví dụ Python nhúng và 161 lab độc lập. Chỉ build HTML và kiểm tĩnh; không chạy suite/labs/browser. [Báo cáo và nguồn đối chiếu](CHAPTER_ELEVEN_SYNTHESIS_AUDIT.md).

## Rà soát MR1–MR15 · Nền tảng nghiên cứu

Làm sâu cả 15 bài, thêm RF1–RF2 về moving-objective gradients và collective credit. Bổ sung 42 câu quiz, cập nhật 45 MR studio prompts, thêm 6 RF prompts và 5 lab. Làm rõ headroom/budgets, finite-step descent, token events, verification/forgetting, support gradients, CSD detach và joint-policy/GKPO; sửa 26 fields và 6 visualization labels có guard. Snapshot có 258 trang nội dung, 256 bài có quiz, 289 ví dụ Python nhúng và 166 lab độc lập. Chỉ build HTML/kiểm tĩnh; không chạy tests/labs/browser. [Báo cáo và nguồn đối chiếu](MR_RESEARCH_FOUNDATIONS_AUDIT.md).

## Rà soát HS/LS · Học cách học và đánh giá bằng chứng

Làm sâu hai bài hiện có: mục tiêu/evidence, self-explanation/claim/source checks, AI assistance, memory/cues, guidance/fading, spacing/interleaving/feedback, calibration và assessment/study design. Thêm 14 câu quiz, cập nhật 6 studio prompts, thay KL worksheet và thêm calibration worksheet; hai lab mới dùng standard library. Giữ 260 mục điều hướng, 258 trang và 256 bài có quiz; có 290 ví dụ Python nhúng và 168 lab độc lập. Chỉ build HTML/kiểm tĩnh; không chạy tests/labs/browser. [Báo cáo](HS_LS_STUDY_FOUNDATIONS_AUDIT.md).

## Rà soát F1–F8 và R1–R17 · Foundations

Làm sâu 22 bài hiện có, thêm R15–R17 với 62 quiz mới, 66 studio prompts cập nhật, 9 prompts mới và 6 lab standard library. Bổ sung estimator/optimizer/graph contracts, model-based planning, continuing average reward và constraints/risk. Sửa 73 fields có guard, gồm roadmap; chuyển summary/quiz sau toàn bộ phần học. Snapshot có 263 mục điều hướng, 261 trang nội dung, 259 bài có quiz, 296 ví dụ Python nhúng và 174 lab độc lập. Chỉ build HTML/kiểm tĩnh; không chạy tests/labs/browser. [Báo cáo và nguồn](F_RL_FOUNDATIONS_AUDIT.md).

## Mid-training · MT1–MT6

Thêm sáu bài sau F8 về stage/objective, data mixtures, continuation/retention, long context, synthetic reasoning và stage/final-pipeline evaluation. Có 36 quiz, 18 studio prompts và 6 worksheet standard library; bổ sung cầu nối N5/F8/B4 và roadmap. Snapshot mới có 269 mục điều hướng, 267 trang nội dung, 265 bài có quiz, 302 ví dụ Python nhúng và 180 lab độc lập. Đã build HTML/kiểm tĩnh; không chạy tests/labs/browser/model. [Báo cáo và nguồn](MID_TRAINING_FOUNDATIONS.md).

## Frameworks ở đầu chương

Danh mục 118 projects được phân vào 69 điểm mở đầu, phủ Chương 1–11 và 62 nhóm điều hướng. Mỗi nơi có 3–4 starting points và danh sách mở rộng theo vai trò, gồm LLM RL trainers, serving/rollout, agent environments/evaluators, SFT/pretraining, toán/ML và research references. Counts bài/quiz giữ nguyên. [Danh mục đầy đủ](FRAMEWORK_MAP_V5.md).

## Offline RL · O1–O9

Làm sâu O1–O6 và thêm O7–O9: constraints, model uncertainty và return-conditioned learning. Có 84 field edits, 10 diagram edits, 30 quiz cũ được sửa, 36 quiz mới, 27 studio prompts và 9 worksheets. Snapshot có 272 navigation/270 content/268 quiz-bearing lessons, 311 embedded Python, 28 GPU scripts và 189 standalone labs. Chỉ build/kiểm tĩnh; không chạy tests/labs/browser/simulator/model. [Báo cáo](OFFLINE_RL_FOUNDATIONS_AUDIT.md).


## Thử để hiểu trong 270 trang nội dung

Có 282 khối tương tác dùng 65 mô hình hữu hạn: prediction feedback, sliders/selects, presets, phép tính từng bước, biểu đồ và bảng so sánh với cấu hình A đã ghim. O1–O9 có 21 khối. Phần thực hành không đánh dấu quiz hoặc mastery; giữ nguyên 268 progress IDs. [Hướng dẫn và phạm vi xác minh](INTERACTIVE_LABS_V5.md).


## World Models W1–W6

Làm sâu sáu bài hiện có: observation/belief và model uncertainty, RSSM losses/estimators/λ-return, MuZero targets/search, DT conditioning/causality, VLA action/control contracts và unit-aware physical evaluation. Có 135 guarded field edits, 16 diagram edits, 33 quiz cũ viết lại, 24 quiz mới, 18 studio prompts và 6 worksheets. Counts: 272 navigation/270 content/268 quiz, 317 Python nhúng, 28 GPU scripts, 195 standalone labs, 282 tương tác. Chỉ build/kiểm tĩnh; không chạy test/lab/browser/model. [Báo cáo](WORLD_MODELS_FOUNDATIONS_AUDIT.md).

## Rà sâu RLHF HF1–HF7 — 12/12/2026

Làm sâu bảy bài hiện có về feedback distributions, reward identifiability/calibration/noise, KL units/gradient/retention, PPO bootstrap/trace masks và baseline, filtering/rejection/best-of-N, AI-judge protocol và evaluation khi thiếu nhãn. Có 57 guarded field edits, 35 quiz mới, 21 studio prompts cập nhật và 7 worksheets mới; giữ nguyên 8 panel video/slides Nathan Lambert. Counts: 272 navigation/270 content/268 quiz, 324 Python nhúng, 28 GPU scripts, 202 standalone labs, 282 tương tác/65 models. Chỉ build/kiểm tĩnh; không chạy test/lab/browser/model/judge API. [Báo cáo, nguồn và giới hạn](RLHF_HF1_HF7_DEPTH_AUDIT.md).
