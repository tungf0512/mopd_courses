# Rà soát nền tảng Tokenization và Embedding — 03/12/2026

> Hồ sơ đợt TK1–TK3/EM1–EM3. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-token-embedding-2026-12-03`. Baseline: commit `891ae9c`, 178 mục điều hướng, 176 trang nội dung và 174 bài có quiz. Đợt này bổ sung sáu bài, làm rõ B2 và build lại HTML; **không chạy test, browser, lab hoặc training** theo yêu cầu.

## Phần đã có và khoảng trống

B2 đã có BPE nhập môn, bytes/Unicode/round-trip, bảng embedding và hợp đồng tokenizer trong post-training. F2/F8 có likelihood/BPB; TF1 có kiến trúc và tied-gradient paths; SF2 có role spans/chat supervision. Không coi những kiến thức này hoàn toàn vắng mặt. Phần thiếu chủ yếu là các phép suy và ví dụ nối chúng thành một nền tảng có thể tự thực hành.

| Bài mới | Nội dung bổ sung | Người học cần làm được |
|---|---|---|
| TK1 — Text và pipeline | Bytes/code points/code units/graphemes, NFC/NFKC, offsets, streaming và special tokens | Theo hai dạng của chữ “ắ” qua pipeline; chỉ ra thông tin bị mất và đơn vị offset |
| TK2 — BPE và WordPiece | Weighted pair counts, overlap, merge ranks, longest-prefix và unknown policy | Tính hai training steps; giải thích vì sao `abcd` thành `[ab,cd]` hoặc `[abc,d]` theo thuật toán |
| TK3 — Unigram và likelihood | Sum/max DP, posterior/expected counts, segmentation sampling, token/text events và BPB | Tính evidence `0,3025`, posterior `81/121` và phân biệt canonical-path NLL với text marginal |
| EM1 — Lookup và gradient | One-hot/gather/scatter-add, dense head, tied parameters, padding và vocabulary migration | Tính gradient khi ID lặp; giải thích vì sao thêm một output row đổi cả xác suất tokens cũ |
| EM2 — Objectives và geometry | Skip-gram, negative sampling, noise-dependent optimum, dot/cosine và không nhận dạng | Suy `log[p/(kq)]`; dựng metric reversal và basis transform giữ predictions của mô hình bilinear |
| EM3 — Sentence embeddings | Masked pooling, contrastive objective, positive/negative semantics, index compatibility và retrieval metrics | Tính loss/partials, unit-vector ranking, MRR/recall/hit; phân biệt similarity, relevance và truth |

Hai nhánh TK1–TK3 và EM1–EM3 nằm ngay sau B2 trong điều hướng. Mỗi bài có mục tiêu, điều kiện tiên quyết, giải thích từng bước, ví dụ hữu hạn, lab tham chiếu, nguồn, bốn câu quiz và ba prompt Learning Studio. [Audit matrix](../curriculum_data/token_embedding_v5/audit_matrix.json) ghi prior coverage và bằng chứng học tập cụ thể.

## Những diễn đạt được làm chặt

Có **12 field/object edits có guard trong B2**; đây là số trường/đối tượng được cập nhật, không phải 12 lỗi toán học độc lập. Các edits tách tokenizer khỏi embedding, đánh dấu IDs minh họa, giới hạn byte-coverage/cost claims, thay semantic-neighbor guarantee bằng cách đọc theo objective, và sửa summary cùng ba quiz cho nhất quán.

- BPE training học merge priorities; inference theo ranks khác longest-prefix và khác WordPiece branch được dẫn.
- Giữ đủ byte values không đảo được thông tin preprocessing đã bỏ, cũng không bảo đảm model hiểu mọi ngôn ngữ.
- Token-level ratios/KL cần cùng ý nghĩa hành động tại prefixes tương ứng. ID permutation có thể căn chỉnh; đổi segmentation cần objective/mapping khác. Text-level distillation rồi retokenize vẫn là một lựa chọn.
- BPB đổi đơn vị khi protocol phù hợp, chưa tự cộng xác suất của mọi token sequence decode thành cùng text.
- Static rows, contextual states và sentence vectors khác nhau. High cosine chưa chứng minh đồng nghĩa, entailment hoặc factual correctness.

Các bài B1, TF1, F2, F8, SF2, SF4, N5, KD4, roadmap và resources có liên kết học tiếp. Không thay mapping video Nathan Lambert.

## Nguồn và giới hạn suy luận

Đã đối chiếu selected passages của [Unicode normalization UAX15 rev.58](https://www.unicode.org/reports/tr15/tr15-58.html), [text segmentation UAX29 rev.49](https://www.unicode.org/reports/tr29/tr29-49.html), [BPE §3.2](https://aclanthology.org/P16-1162.pdf), [Unigram/subword regularization §3.2–3.4](https://aclanthology.org/P18-1007.pdf) và [SentencePiece](https://aclanthology.org/D18-2012.pdf). SentencePiece là một hệ thống có nhiều model/configs; không suy mọi artifact dùng cùng normalization hoặc coverage.

Embedding dùng [Skip-gram/negative sampling §2–2.2](https://arxiv.org/html/1310.4546v1), [Sentence-BERT §3–4](https://arxiv.org/html/1908.10084v1), [SimCSE §2–3](https://arxiv.org/html/2104.08821v2) và [PyTorch 2.15 Embedding](https://docs.pytorch.org/docs/2.15/generated/torch.nn.Embedding.html). Các gradients, population scalar optimum, coordinate invariance và ví dụ retrieval là phần tự suy dưới assumptions đã nêu; không gán thành kết quả benchmark của papers.

Đã đọc source text của [tiktoken educational BPE tại `79dc2c0`](https://github.com/openai/tiktoken/blob/79dc2c0533685b893616c78160b5d9e40876e724/tiktoken/_educational.py) và [BERT WordpieceTokenizer tại `eedf571`](https://github.com/google-research/bert/blob/eedf5716ce1268e56f0a50264a88cafad334ac61/tokenization.py#L300-L360). Scope là các functions/ranges được ghim, không phải toàn bộ production tokenizer hay WordPiece trainer. [Source review](../curriculum_data/token_embedding_v5/source_review.json) · [Pins/ranges](../curriculum_data/token_embedding_v5/source_pins.json).

## Inventory và trạng thái thực thi

- **6 bài, 6 lab CPU, 24 quiz, 18 prompt mới**. Phần prose giảng dạy của mỗi bài mới có 840–977 từ theo bộ đếm repo, không tính code/quiz/nguồn.
- [Inventory](../curriculum_data/token_embedding_v5/inventory.json): **184 mục điều hướng, 182 trang nội dung, 180 bài có quiz; 208 code examples, 28 GPU scripts, 82 standalone labs** toàn repo. CSV/ledger/count expectations đã đồng bộ.
- [Labs](../labs/token_embedding_v5/README.md) chỉ dùng standard library và các fixtures hữu hạn. Không train tokenizer, Word2Vec hoặc sentence encoder; không triển khai đầy đủ grapheme segmentation.

Đã build HTML và kiểm tra source/cú pháp bằng Python AST, JSON parse, `node --check` và `git diff --check`. Không thực thi inline JavaScript, test runner, lab bodies hoặc upstream tokenizer/model. Phạm vi này chưa xác nhận rendering, lab outputs, Unicode conformance toàn diện, training hoặc task quality. [Release status và HTML hash](../curriculum_data/token_embedding_v5/release_status.json); các báo cáo PASS cũ giữ phạm vi snapshot gốc.
