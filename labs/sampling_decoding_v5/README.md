# Sampling và Decoding — finite reference labs

Tám lab chỉ dùng Python standard library. Build đọc và nhúng source, không chạy lab. **Chưa thực thi lab hoặc test trong đợt cập nhật này theo yêu cầu.** Tính tay trước khi tự chạy reference ở một thời điểm khác.

| Bài | File | Bài toán |
|---|---|---|
| SD1 | `sequence_events.py` | Exact A/EOS tree, complete/prefix/cap và selected population |
| SD2 | `categorical_draws.py` | Supplied-uniform CDF/Gumbel, endpoints, replacement; không Monte Carlo |
| SD3 | `logit_transforms.py` | Exact top-k/top-p/min-p, order counterexample, temperature2 |
| SD4 | `sequence_search.py` | Finite greedy/beam tree, MAP.396/greedy.306 và length-score reversal |
| SD5 | `constraints_and_penalties.py` | Sign-aware penalty, bigram/parser toy, local.5/global.9 conditioning |
| SD6 | `candidate_decisions.py` | Answer mass, oracle pass5 và expected-utility matrix |
| SD7 | `speculative_mass.py` | Accepted/residual mass proof,zero support,expected tokens/cost |
| SD8 | `decoding_protocol.py` | Log normalization,support failure và finite subset coverage |

Đây là finite algebra/records với assumptions rõ, không là production sampler, grammar engine hoặc server benchmark. SD4 dùng depth2 rồi EOS probability1; SD5 automaton chỉ chấp nhận một letter rồi EOS. SD7 xử lý probability mass, không mutate cache hoặc gọi draft/target. Không import Torch/Transformers, download model, gọi tokenizer/generation API hoặc chạy training. [Audit](../../docs/SAMPLING_DECODING_FUNDAMENTALS_AUDIT.md) và [source review](../../curriculum_data/sampling_decoding_v5/source_review.json) ghi phạm vi.
