# Rà soát nền tảng SFT và Transformer — 03/12/2026

> Hồ sơ đợt TF1–TF3/SF1–SF4. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu bên dưới giữ theo snapshot gốc.

Snapshot: `v5-sft-transformer-2026-12-03`. Baseline: commit `621f55d`, 171 mục điều hướng, 169 trang nội dung và 167 bài có quiz. Đợt này bổ sung nội dung và build HTML; **không chạy test suite, browser, lab, template renderer hoặc trainer** theo yêu cầu.

## Kết quả rà soát

F5–F8 đã có backprop/norm, attention forward, RoPE/GQA/cache, teacher forcing/sampling và mask shifting. B2/B4 có tokenizer/chat template, LoRA và rank/norm/init; N5 đã có TinyGPT từ đầu; PG5 có general loss reductions. Những phần này được đánh dấu đã có hoặc có một phần, không coi là thiếu chỉ do chưa có chương riêng.

Các khoảng trống là derivations/assumptions nối architecture tới backward, rồi supervised event tới labels/layout/update thực. Đã bổ sung **TF1–TF3 sau F7** và **SF1–SF4 sau B4**, giữ các IDs cũ. [Audit matrix](../curriculum_data/sft_transformer_v5/audit_matrix.json).

| Bài mới | Kiến thức nền tảng | Bằng chứng người học cần tạo |
|---|---|---|
| TF1 — Architectures/tensors | Encoder-only, decoder-only, encoder–decoder; self/cross masks; heads/softmax axes và tied-weight gradients | Trace rectangular cross shape [2,2,3,4], target shifts và hai gradient paths của shared embedding/head |
| TF2 — Attention backward | dV/dP, softmax VJP, dQ/dK/dX, shared KV, all-masked/dropout/numerical contracts | Suy six derivatives; q=0 fixture dQ=1/dK=0; equal-values/single-key branches |
| TF3 — Block geometry | Pre/post Jacobians, LN/RMS ε/affine invariances, SwiGLU counts, RoPE proof/cache coordinates | Tính shift invariance, RMS Jacobian, parameter budget và periodic rotary counterexample |
| SF1 — Conditional MLE | Sequence NLL, teacher forcing, CE gradient, mask versus detach, shift/EOT convention | Tính p−onehot và mask[0,1,1]; suy answer loss vẫn truyền gradient qua prompt context |
| SF2 — Data/spans | Role/tool targets, full/completion/assistant-only, template boundaries, EOS/PAD/cutoff, quality/mix/split | Trace rendered/token labels và empty-target counts; scope small-data claims |
| SF3 — Packing/reductions | Independent samples khác continuous streams, boundary masks/positions/targets, token/example means, accumulation | Vẽ six-token packing; so token mean 0,5 với example mean 1; khai báo rank/microbatch counts |
| SF4 — Adapters/evaluation | LoRA VJP/init/factor/merge, frozen-base graph/memory, QLoRA units và recipe evaluation | Suy dA/dB, composition cross terms, parameter counts và merge/retention/cost contracts |

Mỗi bài có prerequisites/mục tiêu, giải thích, dẫn xuất/công thức, ví dụ tính tay, một lab standard-library, primary sources, **4 quiz có giải thích và 3 prompt Learning Studio**. Tổng thêm **7 bài, 7 lab CPU, 28 quiz và 21 prompt**. Teaching-word counts của bài mới khoảng **823–959 đơn vị whitespace**, loại code/quiz/headings/objectives/summary/references. Đây là chỉ báo bài ngắn, không là chứng nhận correctness hoặc hiệu quả học.

## Chỉnh bài cũ và ví dụ SFT

Có **23 field/object edits có guard old/new** trong B4, F6, F7, F8, N5 và FW3. Đây là số edit records, không phải 23 lỗi toán độc lập. [Corrections](../curriculum_data/sft_transformer_v5/related_corrections.json).

- B4 tách SFT objective khỏi PEFT parameterization; assistant-only là một choice, mask prompt target không detach context. Scope LIMA, learning rate/target modules, capacity, memory và merge/latency claims theo assumptions.
- F6/F7 thống nhất causal current-token visibility, unmasked permutation statement, softmax positivity, pre/post norm và empirical activation claims. Không coi pre-norm/RoPE là universal quality guarantees.
- F8 tách likelihood/perplexity khỏi general task quality, ghi common-data/mask/byte units. N5 được scope về TinyGPT autoregressive implementation thay vì mọi LLM.
- FW3 GPU snippet giữ base model Qwen2.5-0.5B, nhưng khai báo text-only ChatML template có generation spans/EOT trong assistant loss; explicit assistant-only, completion-only, packing, NLL và model revision. Không dựa vào tên dataset để mặc định loss đúng hoặc dự báo loss giảm đều.

Model/tokenizer revision trong ví dụ là `060db6499f32faf8b98477b0a26969ef7d8b9987`. Chỉ đọc `tokenizer_config.json`: im_start/im_end có trong special-token metadata, PAD/EOS gốc là endoftext và template gốc chưa có generation-mask blocks. Template giảng dạy mới không phải vendor tools template. Snippet lọc conversations text-only, lưu template cùng artifact và đổi EOT theo contract. Không load weights/tokenizer executable code hoặc chạy rendering/training trong đợt này.

## Nguồn và phạm vi đối chiếu

Đã đọc selected passages trong [Transformer §3](https://arxiv.org/html/1706.03762v7), [BERT §3.1](https://arxiv.org/html/1810.04805v2), [Pre/Post-LN initialization](https://arxiv.org/html/2002.04745v1), [RMSNorm §4](https://arxiv.org/html/1910.07467v1), [GLU variants §2](https://arxiv.org/html/2002.05202v1), [RoFormer §3.2](https://arxiv.org/html/2104.09864v5), [LoRA §4](https://arxiv.org/html/2106.09685v2), [QLoRA §2–3](https://arxiv.org/html/2305.14314v1) và [LIMA hypothesis/data framing](https://arxiv.org/html/2305.11206v1). Các finite gradients/fixtures mới là tự suy từ objectives và information contracts, không là benchmark reproduction.

API semantics được đối chiếu với [PyTorch 2.15 SDPA](https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.scaled_dot_product_attention.html), [CrossEntropyLoss](https://docs.pytorch.org/docs/2.15/generated/torch.nn.CrossEntropyLoss.html), [Transformers chat templates](https://huggingface.co/docs/transformers/chat_templating) và [TRL SFT docs](https://huggingface.co/docs/trl/sft_trainer). Exact implementation statements tham chiếu [TRL `1e5490f` SFTTrainer](https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/sft_trainer.py) cùng helper template đã ghim: masks→labels, per-sequence packing boundaries, valid-label denominator và custom-template fallback. Không gán mọi branch/backend/release cùng behavior.

[Source pins/ranges](../curriculum_data/sft_transformer_v5/source_pins.json) · [Source review/limits](../curriculum_data/sft_transformer_v5/source_review.json). Upstream source chỉ đọc như text. Pin model/TRL chưa là full dependency lock hoặc chứng nhận GPU/DDP/PEFT compatibility. Không thay video mapping: vẫn 15 video Nathan Lambert, 43 mapped lessons, 48 placements ngoài Q&A/resources.

## Artifact và kiểm tra tĩnh

- [TF1–TF3](../curriculum_data/sft_transformer_v5/transformer.md), [SF1–SF2](../curriculum_data/sft_transformer_v5/sft_objective_data.md), [SF3–SF4](../curriculum_data/sft_transformer_v5/sft_packing_adapters.md), [7 labs](../labs/sft_transformer_v5/).
- [Inventory](../curriculum_data/sft_transformer_v5/inventory.json): **178 mục điều hướng, 176 trang nội dung, 174 bài có quiz; 202 code examples, 28 GPU scripts và 76 standalone labs** toàn repo. CSV/ledger/manifest và count expectations trong test source đã đồng bộ; tests không chạy.
- Stage `source_and_tests/sft_transformer_v5.py` chạy sau Reward Modeling, trước `LEARNING_IDS`; hai insertion groups và old-value guards được giữ ở pure authoring transform/browser registration. Build chỉ nhúng code.

Đã build HTML, parse Python/JSON và modified GPU snippet, kiểm cú pháp inline JavaScript và diff whitespace. Phạm vi này không xác nhận runtime rendering, packed/unpacked equality, template/label execution, lab outputs, numerical gradients thực chạy, GPU training hoặc quality/retention. [Release status và HTML hash](../curriculum_data/sft_transformer_v5/release_status.json); các báo cáo PASS cũ chỉ áp dụng snapshot gốc.
