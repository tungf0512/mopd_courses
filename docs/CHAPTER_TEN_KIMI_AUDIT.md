# Rà soát Chương 10 · Kimi K3

Làm sâu bài chính Chương10 cùng các foundations về effort, clipping, group statistics, scheduling và evaluation. Phạm vi **30 bài hiện có**, mở rộng tại chỗ **17 bài**, giữ dẫn xuất sẵn có của13bài và ghi lý do. Đây là dependency review cho Chương10, không nhận đã rà lại toàn khóa học. [Bảng quyết định từng bài](../curriculum_data/chapter_ten_v5/audit_matrix.json).

## Ba bài nền tảng mới

| Bài | Nội dung và ví dụ |
|---|---|
| **KC1 · Effort và budgets** | Conditional policy khác deployment controller; relative baseline budgets, reward override/linear cost/hard constraints; known-table allocation, frontier và selector access. Toy adaptive quality.8 ở expectedcost1.5 vẫn cho hard requests cost3; reward penalty có thể ưu tiên policy còn10%violations. |
| **KC2 · Clipped signals** | Coefficient mean, local score gradient và optimizer displacement; normalized three-action oracle, shared-parameter direction reversal, score-weighted bias bound, tail/support diagnostics và baseline/scale order trước clip. |
| **KC3 · Partial rollouts** | Collection barrier khác all-K group eligibility; multi-version behavior law; unequal chunk means, actor/observation masks; artificial pause khác true terminal và value bootstrap; state/cache/consumption provenance. |

Mỗi bài có objectives, prerequisites, worked examples, summary, nguồn, **6 quiz**, **3 Learning Studio prompts** và lab standard library. Bài chính thay simulation synthetic probabilities bằng exact normalized-law expected-gradient fixture. Tổng **18 quiz mới, 9 studio prompts và4lab độc lập**; embedded Python tăng3 do main block được thay tại chỗ.

## Những sửa chính xác trong nội dung cũ

- **Effort conditioning:** giữ3domains×3efforts theo report, nhưng không suy uniform/independent cells hoặc student tự chọn compute tối ưu. Bổ sung b0(x),τ và token-count units theo domain; reward override không tự là hard constraint.
- **Clipping:** Eq15 giới hạn detached scalar teacher/student gap. Bỏ bảo đảm chặn norm mọi gradient/update hoặc “giữ mọi token”. Phân biệt reward clamp, importance weighting/dropping, PPO clipping và global gradient clipping.
- **Ví dụ chuẩn hóa:** shared logit,p=.5,prefix weights.6/.4,teachers.9/.01 cho raw ascent≈−.12993 và clippedc1≈+.06986. Giữ dấu per-token coefficients không giữ hướng total gradient. Đây là analytic toy, không là Kimi hyperparameter hoặc measured training result.
- **Partial rollout:** report collection pause tại fractionλ completions và dispatch khi prompt đủKresponses. Không mặc định mọi unfinished fragment được học ngay hoặc có final task reward. Thêm versions, stale-data scope, group/denominator và terminal-boundary contracts.
- **Top-k evidence:** giữ no-clear-advantage observation trong reported setting, không gọi top-k tự chính xác hơn hoặc suy sampled feedback universally đủ. Cross-report Kimi/DeepSeek không là controlled estimator ablation.
- **Teacher-grid figure:** sửa caption để giữ domain assignment, sampled effort và những sampling/controller details cần công bố riêng.

## Nguồn và giới hạn kiểm tra

Nguồn chính [Kimi K3 v2](https://arxiv.org/pdf/2607.24653v2), §4.1/Eq15 và §5.3. [Snell et al.](https://arxiv.org/abs/2408.03314) được đọc abstract cho compute-allocation context; [Pardo et al.](https://proceedings.mlr.press/v80/pardo18a.html) được đọc proceedings abstract cho time-limit/partial-episode distinction. [Source review](../curriculum_data/chapter_ten_v5/source_review.json) ghi phạm vi thực sự đọc và các derivations độc lập; GitHub wrapper ban đầu không được coi là raw PDF đã parse.

Snapshot có **256 mục điều hướng, 254 trang nội dung, 252 bài có quiz, 282 ví dụ Python nhúng, 28 GPU scripts và158lab Python độc lập**. Build HTML từ đầy đủ authoring chain; kiểm tĩnh guarded edits, IDs/links/headings/answer indices, Python AST, inline JavaScript syntax, coverage/ledger và digests. Inventory expectations được cập nhật; các stages trước giữ nguyên source ngoài release-supersession metadata.

**Không chạy test suite, lab, browser rendering, model/controller training hoặc partial-rollout benchmarks. Chưa commit/push.** [Trạng thái snapshot](../curriculum_data/chapter_ten_v5/release_status.json).
