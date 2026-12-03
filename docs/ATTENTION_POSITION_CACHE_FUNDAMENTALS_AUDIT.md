# Rà soát Attention, Positional Encoding và KV Cache — 03/12/2026

> Hồ sơ đợt AT1–AT3/PE1–PE2/KV1–KV3. Bản hiện tại có 225 trang nội dung/223 bài có quiz; xem [Information Theory/Entropy/CE/KL](INFORMATION_THEORY_FUNDAMENTALS_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-attention-position-cache-2026-12-03`. Baseline: commit `82b796a`, 202 mục điều hướng, 200 trang nội dung và 198 bài có quiz. Đợt này bổ sung tám bài, sửa các mô tả thiếu điều kiện và build HTML. **Không chạy test, lab, browser, model hoặc attention/cache backend** theo yêu cầu.

F6/F7/S2 đã có QKV, scale, multi-head, RoPE, GQA, prefill/decode và paging nhập môn. TF1–TF3 đã có architectures, attention VJP, rotary identity/pairing; SF3 có mask/packing và N5 có implementation walkthrough. Audit ghi nhận các nội dung ấy, rồi bổ sung những chuỗi giải thích còn thiếu giữa phép toán, tensor axes, positional coordinates và inference state.

## Attention

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| AT1 — Operator | Q/K/V, softmax coupling, scale/temperature, convex hull, dropout, mask/empty rows và permutation scope | Tính output1,5; giải row-shift invariance và nêu điều kiện convex combination |
| AT2 — Heads và masks | MHA/MQA/GQA shapes, Dk/Dv/Hq/Hkv, parameter counts, cached chunks và API mask polarity | Suy256/160 weights ở D8, map heads4:1 và visibility2×5 sau prefix3 |
| AT3 — Online softmax | State max/mass/numerator, block merge, empty blocks, tiling/recomputation, exact/float và IO/FLOP distinctions | Gộp đúng ra1,5 thay vì mean1; phân biệt dense arithmetic với materialization |

AT1–AT3 nằm sau F6. Attention backward được giữ ở TF2 thay vì viết lại một bài cùng nội dung. Công thức, shape và ví dụ đại số được nối với [Transformer §3.2](https://arxiv.org/html/1706.03762v7), [GQA §2](https://arxiv.org/pdf/2305.13245), [FlashAttention §3.1](https://arxiv.org/pdf/2205.14135) và [FlashAttention2](https://arxiv.org/pdf/2307.08691). Không suy benchmark hoặc quality parity từ các phép đếm.

## Positional Encoding

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| PE1 — Các họ vị trí | Learned absolute cross terms, sinusoidal offsets, relative buckets, ALiBi và indexing/generalization | Khai triển score21, suy sinusoidal dot, tính ALiBi weights4/7,2/7,1/7 |
| PE2 — Rotary coordinates | Column-vector convention, fixture−11, partial rotary dimension, pairing/checkpoint, logical positions, interpolation/frequency/cache contracts | Chỉ rõ q/k nào giữ cố định trong identity và vì sao đổi config có thể invalidates deep states |

PE1–PE2 nằm sau F7, có links đến TF3. Các phép suy hữu hạn được phân biệt với nhận định thực nghiệm của [RoFormer §3.2](https://arxiv.org/html/2104.09864v5), [ALiBi §3](https://arxiv.org/pdf/2108.12409) và [Position Interpolation](https://arxiv.org/pdf/2306.15595). Một công thức định nghĩa được ở vị trí xa chưa chứng minh retrieval/reasoning tốt ở vị trí đó. Phân tích dynamic-frequency invalidation là suy luận từ dependencies, không quy kết mọi implementation có cùng hành vi.

## KV Cache

| Bài mới | Nội dung bổ sung | Người học tự làm được |
|---|---|---|
| KV1 — Lifecycle | Causal induction, processed/sample/feed counters, logit shift, chunks, self/cross cache và cost scope | Theo prompt3→sample vẫn3→feed4; suy vị trí query và keys được phép |
| KV2 — Layout và ownership | Payload/GiB, GQA, capacity/pages/slack, logical/physical mapping, sharing/copy-on-write và beam reorder | Tính64bytes/12slots/62,5GiB; theo parents[2,0,2] và tách mutations |
| KV3 — Validity | Prefix/config invalidation, architectural windows/eviction, fixed-row error bound, quantization/offload và speculative rollback | Giải output2→3 khi bỏ một zero value; phân biệt crop length với phục hồi dữ liệu bị overwrite |

KV1–KV3 nằm sau S2. [PagedAttention §4](https://arxiv.org/pdf/2309.06180) hỗ trợ phần block mapping/ownership; [Hugging Face cache explanation](https://huggingface.co/docs/transformers/cache_explanation) và [cache strategies](https://huggingface.co/docs/transformers/kv_cache) cung cấp bối cảnh API được đọc ngày03/12/2026. Ví dụ causal induction, memory/page arithmetic và eviction bound là phép suy có assumptions; không là chứng nhận mọi cache class hoặc khả năng rollback của một backend.

## Chỉnh sửa và tích hợp

Có **27 field/object edits với old-value guards**: F6 có6, F7 có11, S2 có7, P3 có3. Một edit có thể thay cả một math/quiz object, không phải27 lỗi toán độc lập.

- F6: scope variance motivation, saturation, nonempty masked softmax và incremental-attention cost; causal query được thấy chính input của nó.
- F7: fixed-vector rotary identity, rotary dimension, parameter-width assumptions, KV payload/batch/units, empirical GQA quality và context-extension contract. Ví dụ128000 tokens khác131072 tokens được ghi rõ.
- S2: bỏ phát biểu cache tăng vô hạn trong mọi loại layer; phân biệt processed/retained/allocated lengths, exact operator với bitwise output, và FlashAttention IO với FLOP counts. GPU lab được gọi là template chưa chạy.
- P3: làm rõ SDPA là backend-selection API; việc tránh full score materialization phụ thuộc fused backend đủ điều kiện.

[PyTorch2.15 SDPA](https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.scaled_dot_product_attention.html) và [MultiheadAttention](https://docs.pytorch.org/docs/2.15/generated/torch.nn.MultiheadAttention.html) được đối chiếu riêng cho boolean polarity, dropout và rectangular alignment. Đây là documentation review, không phải package lock hoặc all-backend execution audit. [API contracts](../curriculum_data/attention_position_cache_v5/api_contracts.json) và [source review](../curriculum_data/attention_position_cache_v5/source_review.json) ghi passages/phạm vi cụ thể.

Roadmap/resources và F6/F7/S2/TF1–TF3/P3/N5/SF3/TK2 có liên kết học tiếp. [Audit matrix](../curriculum_data/attention_position_cache_v5/audit_matrix.json) ghi prior coverage, khoảng trống và bằng chứng học tập. Mapping video Nathan Lambert giữ15 videos,43 bài được map và48 placements.

## Inventory và phạm vi kiểm tra

- **210 mục điều hướng, 208 trang nội dung, 206 bài có quiz; 234 code examples, 28 GPU scripts và108 standalone labs** toàn repo.
- Tám bài mới có **812–1.011 instructional words/bài**, không tính code, quiz, references, headings, meaning hoặc summary theo bộ đếm authoring hiện có. Độ dài là tín hiệu rà soát, không phải chứng minh đầy đủ hoặc chính xác.
- Có **8 labs, 32 câu quiz, 24 prompt Learning Studio** mới; [lab guide](../labs/attention_position_cache_v5/README.md). Labs chỉ dùng standard library; không cài dependencies mới.
- Build HTML thành công; parse cú pháp13 Python files và7 JSON files trước khi tạo release record; kiểm cú pháp một inline script bằng `node --check`; so lesson links/IDs/quiz answer indices trong authoring catalogue và kiểm diff whitespace. Chỉ compile/parse source, không thực thi inline JavaScript hoặc lab bodies.

CSV/ledger/count expectations được đồng bộ nhưng **test suite chưa chạy**. Không xác nhận browser/KaTeX rendering, numerical lab outputs, backend parity, memory/latency hoặc model-quality/learning outcomes cho snapshot này. Các báo cáo PASS cũ chỉ áp dụng snapshot gốc. [Inventory](../curriculum_data/attention_position_cache_v5/inventory.json) và [release status/HTML hash](../curriculum_data/attention_position_cache_v5/release_status.json) ghi trạng thái cụ thể.
