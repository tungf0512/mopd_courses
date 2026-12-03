# Đọc source theo một sample: nanochat và RL frameworks

Các SHA dưới đây được resolve bằng `git ls-remote` qua SSH ngày01/12/2026. Đã đọc các đoạn source/tài liệu được ghi trong hồ sơ; **không cài/chạy training upstream hoặc bộ test** trong lượt cập nhật nội dung. Source-level mapping không thay runtime trace của một config thực tế.

## 1. Nanochat: từ text tới hành vi

Snapshot: [`karpathy/nanochat@92d63d4e`](https://github.com/karpathy/nanochat/tree/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd).

| Chặng | Source tại SHA | Bài liên quan | Artifact người học nộp |
|---|---|---|---|
| Text/roles → IDs/mask | [`nanochat/tokenizer.py`](https://github.com/karpathy/nanochat/blob/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd/nanochat/tokenizer.py) | B2/F8 | Ví dụ conversation, IDs, supervision mask, chính sách Unicode/special tokens. |
| Documents → batches | [`nanochat/dataloader.py`](https://github.com/karpathy/nanochat/blob/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd/nanochat/dataloader.py) | F8/N5 | Input/target alignment, boundary/cropping, train/validation split và state khi resume. |
| IDs → logits/loss | [`nanochat/gpt.py`](https://github.com/karpathy/nanochat/blob/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd/nanochat/gpt.py) | F6/F7/N5 | Shape map, normalization/position conventions và bảng khác biệt với TinyGPT của khóa. |
| Training lifecycle | [`scripts/base_train.py`](https://github.com/karpathy/nanochat/blob/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd/scripts/base_train.py) | P2/P3/S1/S5 | Theo một batch qua loss/backward/update/eval/checkpoint; ghi tham số config, chưa gán số đo. |
| Prefix → next token | [`nanochat/engine.py`](https://github.com/karpathy/nanochat/blob/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd/nanochat/engine.py) | S2/F8 | Vị trí token, cache/state, sampling và điều kiện dừng. |
| SFT/RL mở rộng | [`scripts/`](https://github.com/karpathy/nanochat/tree/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd/scripts) | B4/R3/Chương2 | Chọn entry point liên quan rồi tự lập contract/source notes; không coi phần chưa đọc là đã kiểm chứng. |

Bắt đầu bằng một conversation có user/assistant và một tool segment. `render_conversation` trả mask cho supervision, còn completion renderer chuẩn bị prefix generation; hãy đối chiếu cách labels dùng mask sau shift. Từ đó tự hỏi: BOS có tự cách ly attention giữa documents không, cropping/resume thay sample nào, và đâu là bước quyết định loss normalization? Hãy tìm câu trả lời trong source thay vì đoán theo tên biến.

TinyGPT của khóa là implementation giảng dạy độc lập: LayerNorm/GELU, tùy chọn learned positions hoặc RoPE, tied weights. Nanochat ở snapshot này có các lựa chọn khác, gồm QK norm, ReLU bình phương và untied embedding/head. RoPE pairing convention cũng khác. Vì vậy map cơ chế/đặc tả và giải thích khác biệt; không copy checkpoint hoặc đòi logits trùng giữa hai kiến trúc.

Mỗi chặng ghi: câu hỏi → code locator → biến cố định/state → input/output shapes → một ví dụ tự tính → phần còn chưa xác minh. Nếu tự chạy sau này, dùng cấu hình nhỏ và environment upstream riêng; examples CPU/MPS của upstream không hứa model nhỏ đạt chất lượng của các run lớn.

## 2. Verl: đi theo một nhánh trainer đã chọn

Snapshot: [`verl-project/verl@ad1bc168`](https://github.com/verl-project/verl/tree/ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f).

Entry point đã đối chiếu là `verl/trainer/main_ppo.py`. Tại SHA này dùng TaskRunnerV1 và chọn trainer theo config. Đường cũ `verl/trainer/ppo/ray_trainer.py` không tồn tại ở tree đã đọc; tránh một hướng dẫn dùng đường dẫn ấy mà không khóa version.

| Phần | Source locator | Câu cần giải thích |
|---|---|---|
| Chọn runtime/trainer | [`main_ppo.py`](https://github.com/verl-project/verl/blob/ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f/verl/trainer/main_ppo.py) | Config chọn lớp/nhánh nào, resource và client nào được tạo? |
| Base update | [`v1/trainer_base.py`](https://github.com/verl-project/verl/blob/ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f/verl/trainer/ppo/v1/trainer_base.py) | `_step_once`, `_compute_old_log_prob`, `_compute_advantage`, `_update_actor` nhận/trả fields nào? |
| Sync hooks | [`v1/trainer_sync.py`](https://github.com/verl-project/verl/blob/ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f/verl/trainer/ppo/v1/trainer_sync.py) | Khi nào `checkpoint_manager.update_weights` được gọi? |
| Estimator/loss | [`core_algos.py`](https://github.com/verl-project/verl/blob/ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f/verl/trainer/ppo/core_algos.py) | Hàm nào được registry dispatch, std/reduction/mask là gì? |

Trong nhánh đã đọc, batch đi qua sampling/reward/balance, old/ref log-probs, optional values, advantage, optional critic update và actor update. Reward/KL và rollout-correction có config branches; không coi sơ đồ này mô tả mọi recipe/async path. Phân biệt `rollout_log_probs`, `old_log_probs`, current và reference trước khi nói ratio đổi từ distribution nào sang distribution nào.

### Bảng convention nhỏ có thể tính tay

| Case | Worksheet local | Hàm GRPO outcome được đọc trong snapshot |
|---|---|---|
| Rewards[1,0], cùng group | Population std0,5; advantage[1,−1] | Sample std√0,5 cộngepsilon1e−6; magnitude≈0,7071 |
| Singleton reward r | Signal0 theo policy local | Mean0/std1 branch cho r/(1+epsilon) khi normalize bật |
| Reward đồng hạng, G>1 | Signal0 | Centered rewards0; vẫn cần đọc KL/auxiliary terms riêng |

`framework_trace.py` mô phỏng các scalar/mask conventions đã nêu, không import hay thực thi verl. Khi tự chạy upstream, dùng exact recipe/config/environment tương thích SHA, lưu raw fields và logs. Một source map không phải chứng cứ rằng config đã chạy end-to-end.

## 3. Đọc so sánh phạm vi trước khi cài thêm stack

| Repo snapshot | Phạm vi phần đã đọc | Câu hỏi khi học tiếp |
|---|---|---|
| [`THUDM/slime@e3b669fd`](https://github.com/THUDM/slime/tree/e3b669fd1919b12e9c30749cbb11becfd6a271ce) | README architecture/entry-point overview | Megatron training, rollout engine và data buffer kết nối thế nào; custom reward/data generation nằm ở đâu? |
| [`radixark/miles@79449118`](https://github.com/radixark/miles/tree/794491185a9e2e02489555e39a1e2c80c60d4115) | README scope/getting-started/acknowledgment | Những extension nào so với slime thực sự cần cho workload của mình? |
| [`hiyouga/LlamaFactory@c43870d3`](https://github.com/hiyouga/LlamaFactory/tree/c43870d3a1d9f84ee57b0855ea4b74aaf9ccf8db) | README supported-training-approaches | SFT/LoRA/PPO ở snapshot có interface và assumptions nào; khác orchestration của verl ở đâu? |

Không suy feature support/hardware compatibility từ tên repo hoặc từ một bảng scope. Pin recipe/model/tokenizer/data và environment khi chuyển từ đọc sang chạy. Các so sánh ở đây không phải benchmark và không nói bốn frameworks có cùng defaults hay có thể hoán đổi một config.

## 4. Mẫu source-reading note

```text
Question:
Repo / full SHA / file / symbol:
Config branch selected:
Inputs / outputs / shape / dtype:
Which tensors carry gradients?
Masks / reduction / normalization / fallback:
Behavior, old, current, reference identities:
Hand example and expected result:
What would falsify my interpretation?
Read statically / executed locally / upstream integration status:
```

Nộp source note cùng một failure case mới và mapping về công thức trong bài, không chỉ screenshot command thành công. Bộ source pins máy đọc được nằm trong `curriculum_data/implementation_v5/source_pins.json`.

## SFTTrainer: supervision và packing theo source pin

TF1–TF3/SF1–SF4 bổ sung graph và objective trước khi đọc framework. Đợt này đọc selected branches của [TRL SFTTrainer tại `1e5490f`](https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/sft_trainer.py): common-prefix/token spans, applicable masks→ignored labels, per-sequence packing boundaries và valid-token denominator. Custom template chứa generation markers có fallback trong helper đã ghim. [Ranges/model metadata pin](../../curriculum_data/sft_transformer_v5/source_pins.json) · [Audit](../SFT_TRANSFORMER_FUNDAMENTALS_AUDIT.md). Không import trainer, render template hoặc chạy upstream; không thay pin nanochat/verl lịch sử ở các phần trên.

## Tokenizer: training, rank encoding và WordPiece inference

Sau TK1–TK3, đọc `bpe_encode`/`bpe_train` trong [tiktoken educational source tại `79dc2c0`](https://github.com/openai/tiktoken/blob/79dc2c0533685b893616c78160b5d9e40876e724/tiktoken/_educational.py) và `WordpieceTokenizer.tokenize` trong [BERT tại `eedf571`](https://github.com/google-research/bert/blob/eedf5716ce1268e56f0a50264a88cafad334ac61/tokenization.py#L300-L360). Theo alphabet/pre-boundaries, adjacent counts, rank selection, non-overlap/leftmost policy, continuation và whole-word unknown branch. Đối chiếu `abcd` rank/longest-prefix fixture; không suy WordPiece trainer từ inference code. [Pins/ranges và phạm vi đọc](../../curriculum_data/token_embedding_v5/source_pins.json). Chỉ đọc source text; không import hoặc chạy upstream tokenizer, không thay các pins lịch sử.
