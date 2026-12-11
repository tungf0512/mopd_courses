# Mid-training · MT1–MT6

Trước đợt bổ sung, catalogue chỉ có một thẻ Mid-training và sơ đồ vòng đời ở N5; chưa có bài riêng. Đã thêm **sáu bài sau F8**, bổ sung cầu nối trong N5/F8/B4 và cập nhật roadmap. Thuật ngữ mid-training được trình bày theo từng recipe, không coi là một thuật toán hay stage bắt buộc.

| Bài | Kiến thức nền tảng | Ví dụ tính tay |
|---|---|---|
| MT1 | CPT/DAPT/TAPT; checkpoint, data, loss masks, update, evaluation và interface; khác biệt với SFT/RL | Full-target NLL .525 và assistant-target NLL 1.9/3; target shifting |
| MT2 | Data provenance, quality/coverage, document/token shares, sampling/objective weights, repetition, dedup và contamination | Shares 10/11–1/11; corrected loss 4 so uncorrected 2.8; exposure .6–3 |
| MT3 | Fresh adaptation/exact resume; optimizer/scheduler clocks; rewarming, annealing, replay, forgetting và regularization | Quadratic optimum 2α; old/new loss tradeoff; EMA .8; fixed-total replay allocation |
| MT4 | Position/context limits; dependency-rich data; packing masks; length curricula; short-context retention; training memory khác inference KV | Fixed-token score proxy ×4, fixed-batch ×16; document-isolated visibility |
| MT5 | Teacher/generator/verifier; synthetic reasoning, acceptance bias, trace correctness, masks và family leakage | Precision 54/62; harder pool 18/34; no exact overlap nhưng có parent overlap |
| MT6 | Stage effect và final-pipeline effect; common SFT/compute-matched comparators; margins, uncertainty, selection và artifacts | Four-cell mid gains 10/8, interaction −2; budgets 60 so 10 |

Mỗi bài có mục tiêu, prerequisites, hướng học tiếp, trên 1.000 teaching words theo bộ đếm nội dung, ví dụ giải thích, một worksheet standard library, sáu câu quiz có đáp án/giải thích và ba studio prompts. Độ dài chỉ là tín hiệu rà soát; không được dùng làm chứng nhận tính đúng. Tổng bổ sung **36 quiz, 18 prompts, 6 worksheets**. Các số trong worksheets là hypothetical examples, không phải benchmark hay kết quả tái lập paper.

## Nguồn nghiên cứu và giới hạn

- [Don’t Stop Pretraining, ACL 2020](https://aclanthology.org/2020.acl-main.740/): nguồn DAPT/TAPT trên RoBERTa/MLM; phân biệt training-input adaptation với transductive test access.
- [OLMo 2, v3](https://arxiv.org/html/2501.00656v3): focused mid-stage, annealing, data mixtures và checkpoint souping trong recipe của tác giả.
- [SmolLM3, báo cáo tác giả](https://huggingface.co/blog/smollm3): long-context/reasoning mid-training rồi post-training; không suy exact loss mask từ ChatML format.
- [Simple and Scalable Strategies to Continually Pre-train LLMs, v4](https://arxiv.org/html/2403.08763v4): rewarming/redecay/replay và fixed-compute accounting trong các thiết lập được nghiên cứu.
- [Llama 3 report, v3](https://arxiv.org/html/2407.21783v3): context stages và việc giữ short/long capabilities qua SFT.
- [DoReMi, proceedings abstract](https://proceedings.neurips.cc/paper_files/paper/2023/hash/dcba6be91359358c2355cd920da3fcbd-Abstract-Conference.html): proxy domain weighting rồi resampling cho model lớn hơn; không khẳng định proxy transfer luôn thành công.
- [Deduplicating Training Data, ACL 2022](https://aclanthology.org/2022.acl-long.577/): dedup/memorization/overlap context; exact hashes không chứng nhận không có mọi semantic leakage.

Đã đọc các phần liên quan của nguồn, không audit toàn bộ proofs/code/datasets. Phạm vi từng nguồn và các toy tự xây được ghi trong [source review](../curriculum_data/mid_training_v5/source_review.json). [Audit matrix](../curriculum_data/mid_training_v5/audit_matrix.json) ghi các bài mới/cầu nối; [inventory](../curriculum_data/mid_training_v5/inventory.json) ghi counts.

## Tích hợp và kiểm tra tĩnh

Stage `source_and_tests/mid_training_v5.py` áp dụng sau F/RL, trước progress registration. Tám field edits có old-value guards; IDs và quizzes cũ được giữ. Các bài mới có stable IDs `mt-stage-objectives`, `mt-data-mixtures`, `mt-continuation-retention`, `mt-long-context`, `mt-reasoning-data`, `mt-evaluation`.

Đã build HTML và kiểm tĩnh Python/inline-JS syntax, IDs, heading IDs, lesson links, quiz answer indices, insertion/payload ordering, coverage/review ledger và artifact digest. Counts hiện tại: **269 navigation entries, 267 content pages, 265 bài có quiz, 302 embedded Python examples, 28 GPU scripts, 180 standalone labs**. Inventory expectations được cập nhật trong các file test, nhưng không chạy test suite.

Không thực thi worksheets, browser rendering, model/training/evaluation hoặc kiểm GitHub Pages. [Release status](../curriculum_data/mid_training_v5/release_status.json) ghi đúng phạm vi xác minh.
