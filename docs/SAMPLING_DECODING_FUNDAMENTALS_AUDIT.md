# Rà soát Sampling và Decoding — 03/12/2026

> Hồ sơ đợt SD1–SD8. Bản hiện tại có 225 trang nội dung/223 bài có quiz; xem [Information Theory/Entropy/CE/KL](INFORMATION_THEORY_FUNDAMENTALS_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-sampling-decoding-2026-12-03`. Baseline: commit `07c5109`, 210 mục điều hướng, 208 trang nội dung và206 bài có quiz. Đợt này bổ sung tám bài sau F8, sửa những phát biểu thiếu điều kiện và build HTML. **Không chạy test, lab, inline JavaScript, model, sampler, Monte Carlo hoặc benchmark** theo yêu cầu.

F8 đã có next-token prediction, temperature/top-k/top-p/min-p, beam và log-prob/support nhập môn. S2 có speculative acceptance/residual formula; N6 có self-consistency; PG/KD/RM/VR có các phần probability mismatch, selection và evaluation. Audit ghi nhận coverage đó, rồi bổ sung những phép suy và hợp đồng chưa được nối thành bài tự học. [Audit matrix](../curriculum_data/sampling_decoding_v5/audit_matrix.json) ghi prior coverage, khoảng trống và learner evidence từng bài.

## Sampling

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| SD1 — Sequence law | Base/behavior policies, chain rule có EOS, prefix/completion, caps, selection và output events | Tính complete mass0,24 so prefix0,6; capped mass0,36 và conditional share0,625 |
| SD2 — Categorical | CDF intervals/endpoints, weights/indices/counts, replacement, Gumbel-max/race, noise scaling, relaxation và RNG | Chọn supplied-uniform indices; phân biệt cùng distribution với cùng seeded trajectory |
| SD3 — Transforms | Fixed-support temperature entropy/limits/ties, normalized top-k/top-p/min-p, typical criterion và order | Dựng top-k2→top-p0,65 cho singleton, đảo order còn hai tokens |

Các phép suy hữu hạn tách distribution construction khỏi sampler. Nucleus definition/normalization được đối chiếu [Holtzman §3.1](https://arxiv.org/pdf/1904.09751); categorical/Gumbel framing theo [Huijben et al. §II/IV/V](https://arxiv.org/html/2110.01515v2); criterion typical theo [Meister et al. §4.2](https://arxiv.org/html/2202.00666v2). Những lựa chọn decoder này không được trình bày như universal quality ranking.

## Decoding

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| SD4 — Search | Greedy/MAP, finite beam expansion/pruning, EOS/finished state, raw-prefix bounds và length objectives | Tính greedy path0,306 so MAP0,396; giải vì sao length normalization đổi winner/bound |
| SD5 — Constraints | Presence/frequency/sign-aware repetition, prompt counts, no-repeat n-gram, parser/byte state, dead ends và global conditioning | Tính logits1/−4, banned bigram B và local branch0,5 so global conditional0,9 |
| SD7 — Speculative | Actual proposal/intended target, accepted/residual mass proof, overlap/TV, zero-proposal cases, chunk/bonus/rollback và costs | Suy acceptance0,6, khôi phục target mass và dựng speed ratio0,875 dù tokens/round>1 |

[GNMT §7](https://arxiv.org/pdf/1609.08144) và [Murray & Chiang](https://aclanthology.org/W18-6322/) cung cấp bối cảnh length/search objectives. Phản ví dụ greedy, stopping argument và local-versus-global conditioning là các phép suy riêng có assumptions rõ. Syntax/schema validity được tách khỏi task correctness.

Speculative proof đối chiếu [Leviathan Algorithm1/§2–3](https://proceedings.mlr.press/v202/leviathan23a/leviathan23a.pdf) và [Chen Algorithm2](https://arxiv.org/pdf/2302.01318). Bài dùng P=draft,Q=target và map rõ notation của sources. Same law không đồng nghĩa same-seed token sequence; expected tokens dưới constant-acceptance toy không được báo như measured speedup.

## Chọn đáp án và đánh giá

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| SD6 — Decisions | Path/answer mass, plurality vote assumptions, oracle pass@N, imperfect selector, expected utility/MBR và reference weights | Gộp answer mass0,6; tính oracle0,67232 và expected-utility winner0,575 |
| SD8 — Protocol | Base/behavior/search/reward scores, log normalization, trajectory support, RNG/batch invariance, stopping/budget và metrics | Suy logq=logπ−logZ; giải missing-support counterexample và subset pass estimate0,4 |

Self-consistency gains của [Wang et al.](https://arxiv.org/html/2203.11171v4) được giới hạn theo empirical settings; modal answer vẫn có thể sai. [Eikema & Aziz §7.4](https://arxiv.org/html/2005.10283v2) và [sampling approximations](https://aclanthology.org/2022.emnlp-main.754/) hỗ trợ phân biệt mode/expected utility và candidate/reference budgets. [Codex equation1/AppendixA](https://arxiv.org/pdf/2107.03374) hỗ trợ pass@k estimator; bài nêu assumptions khi diễn giải thành performance của fresh samples.

## Chỉnh sửa bài cũ và tích hợp

Có **20 field/object edits với old-value guards**: F8 có13, S2 có4, N6 có3. Một edit có thể thay cả một math/quiz/code object; không có nghĩa20 lỗi toán độc lập.

- F8: scope exposure bias/on-policy claims, perplexity, greedy/beam, temperature limits với tied maxima, top-k ties, nucleus normalization, min-p và pass@1/pass@k. Bỏ suy luận universal từ temperature0/batch-invariant kernels sang mọi backend hoặc KL0 khi sampling policy còn khác.
- F8 embedded helper: giờ dùng standard library với finite-input/positive-temperature validation, explicit one-rule truncation, tie order và renormalization. Nó tạo probabilities, chưa draw token; không âm thầm ưu tiên k khi người học truyền cả k và p.
- S2: ghi actual proposal và desired target, normalized residual/alpha1, notation mapping và conditions. Acceptance-count simulation source được giữ nhưng label ghi rõ toy chưa chạy trong đợt này, không phải speed measurement.
- N6: sửa self-consistency thành answer aggregation dưới decoder policy, nêu extractor/ties/sample assumptions và khả năng wrong modal answer; làm chặt phần giải thích quiz về quality/budget.

Roadmap/resources và F8/N6/S2/KV2/KV3/TK3/SF1/PG4/KD2/RM4/VR6 có crosslinks học tiếp. Registration stage mới chạy sau AT/PE/KV, trước `LEARNING_IDS`, giữ lesson IDs cũ. CSV/ledger/count expectations được đồng bộ. Video mapping giữ15 videos,43 mapped lessons và48 placements.

## API/source đối chiếu

Đã đọc [PyTorch2.15 multinomial](https://docs.pytorch.org/docs/2.15/generated/torch.multinomial.html), [reproducibility](https://docs.pytorch.org/docs/2.15/notes/randomness.html), [Transformers generation](https://huggingface.co/docs/transformers/main_classes/text_generation) và [selected generation utilities](https://huggingface.co/docs/transformers/internal/generation_utils). APIs được dùng để làm rõ weights/indices/replacement, score normalization, stopping và processor semantics; không import hoặc gọi runtime.

Transformers `logits_process.py` được pin ở [commit98143127](https://github.com/huggingface/transformers/blob/98143127ad83facfb0711268fcdcf2bc17cb0cf5/src/transformers/generation/logits_process.py), đọc selected RepetitionPenalty/TopP/MinP branches dưới dạng text. [API contracts](../curriculum_data/sampling_decoding_v5/api_contracts.json) có full SHA, digest và definition-line anchors. Không audit mọi tensor dimension, compile/backend branch hoặc khẳng định một processor order chung cho mọi engine.

[Thinking Machines2025](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) được đọc như original source cho batch-invariance observations trong setup của họ, không là nguyên nhân duy nhất mọi nondeterministic service. [Source review](../curriculum_data/sampling_decoding_v5/source_review.json) phân biệt source passages với phép suy, fixtures và limitations của đợt này.

## Inventory và phạm vi kiểm tra

- **218 mục điều hướng, 216 trang nội dung, 214 bài có quiz; 242 embedded code examples, 28 GPU scripts và116 standalone labs** toàn repo.
- Tám bài mới có **831–912 instructional words/bài**, không tính code, quiz, references, headings, meaning hoặc summary theo bộ đếm authoring. Độ dài là tín hiệu review, không chứng nhận completeness/accuracy.
- Thêm **8 lab CPU, 32 câu quiz, 24 prompt Learning Studio**. [Lab guide](../labs/sampling_decoding_v5/README.md) nêu assumptions và phân biệt finite algebra với model/engine observations. Không cài dependency mới.
- Build HTML thành công; parse cú pháp13 Python files, hai embedded Python source strings và7 JSON files trước release record. Một inline script qua `node --check`; new links/IDs/quiz indices được đối chiếu trong authoring catalogue; diff whitespace được kiểm tra.

**Không chạy test suite, lab bodies, embedded Python, inline JavaScript, browser/KaTeX rendering, sampler/model/tokenizer, training, statistical simulation hoặc benchmark.** Vì vậy không xác nhận numerical lab outputs, runtime/backend parity, measured speed/quality hoặc learning outcomes. Các kết quả PASS cũ giữ scope snapshot gốc. [Inventory](../curriculum_data/sampling_decoding_v5/inventory.json) và [release status/HTML hash](../curriculum_data/sampling_decoding_v5/release_status.json) ghi evidence và giới hạn hiện tại.
