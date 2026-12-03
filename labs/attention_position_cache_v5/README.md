# Attention, Positional Encoding và KV Cache — finite labs

Tám lab chỉ dùng Python standard library. Mỗi file được nhúng dạng source trong bài tương ứng; build không chạy lab. **Chưa thực thi labs hoặc test trong đợt cập nhật này theo yêu cầu.** Dự đoán bằng tay trước khi tự chạy reference sau này.

| Bài | File | Bài toán |
|---|---|---|
| AT1 | `attention_operator.py` | Weights/output1.5, row shift, scale, mask và projection |
| AT2 | `heads_and_masks.py` | Head grouping,256/160 weights và cached visibility2×5 |
| AT3 | `online_softmax.py` | Max/mass/numerator merge, empty blocks và normalization sai |
| PE1 | `positional_families.py` | Bốn hạng absolute score21, sinusoidal dot, ALiBi weights |
| PE2 | `rotary_coordinates.py` | Relative dot−11, norms, offsets và double rotation |
| KV1 | `cache_lifecycle.py` | Causal one-layer scalar toy, processed/sample/feed/chunk records |
| KV2 | `cache_layout.py` | Payload/GiB, pages/slack, sharing ownership và beam parents |
| KV3 | `cache_validity.py` | Eviction2→3, token-prefix match, full-storage rollback và ring positions |

Các labs là phép tính/records hữu hạn với assumptions đã nêu, không import Torch, load model/checkpoint, gọi serving engine hoặc benchmark phần cứng. KV1 dùng IDs làm scalar K/V để minh họa dependencies; output attention của toy không phải next-token logits. KV3 rollback chỉ hợp lệ khi old states còn tồn tại; không mô phỏng mọi cache backend. Xem [audit](../../docs/ATTENTION_POSITION_CACHE_FUNDAMENTALS_AUDIT.md) và [source scope](../../curriculum_data/attention_position_cache_v5/source_review.json).
