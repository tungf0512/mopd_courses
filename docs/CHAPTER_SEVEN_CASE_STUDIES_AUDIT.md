# Rà soát Chương 7 · MiMo-V2-Flash và GLM-5

Rà 26 bài hiện có gắn với Chương7: MOPD, reward/scoring, group statistics, teacher snapshots, retention và evaluation. Làm sâu 15 bài tại đúng ID; 11 bài giữ các nền tảng vừa được bổ sung trong Chương1–6. [Bảng quyết định từng bài](../curriculum_data/chapter_seven_v5/audit_matrix.json)

## Hai bài nền tảng mới

| Bài | Nội dung và ví dụ |
|---|---|
| **CS1 · Factorial ablations** | Định nghĩa estimand, four-cell OPD×ORM design và interaction trên score scale rõ. Với cells50/58/54/65, outcome effect là4 hoặc7 tùy OPD; interaction bằng3. Tách three-arm contrasts, missing cell00, budget choices, replication và fixed-replay/local so với total on-policy effect. |
| **CS2 · Benchmark evidence** | Đọc before/after và best-teacher gaps, percentage points/relative gains, rounding và paired uncertainty. Hai100-problem fixtures cùng gap4 điểm nhưng SE khoảng1,97/6,02 điểm. Exact discordance-tail và noisy-max examples làm rõ selection/winner's curse. |

Các bài chèn sau Chương7, có 12 quiz mới, 6 prompts Learning Studio và 2 lab. Chương chính có thêm một lab về opposing teacher/outcome gradients, nên tổng đợt này thêm 3 scripts standard-library và 3 code examples nhúng. Phần giảng giải CS1/CS2 có957 / 836 từ, không tính code/quiz/nguồn. Độ dài là chỉ dấu biên tập, không thay chứng minh assumptions hoặc empirical verification.

## Các điểm được sửa trong chương chính

- **Self:** bỏ câu hỏi khẳng định snapshot đầu MOPD là lịch chắc chắn của source. Nhãn Self chưa xác định freeze time, previous/EMA/live policy hoặc cache version.
- **Teacher utility:** Table7 xếp hạng teacher theo benchmark; chưa là experiment thay từng teacher trong cùng student recipe. Bỏ suy diễn Self thắng vì calibration, hoặc benchmark labels xác định routing manifest cuối.
- **ORM:** additive advantage thay trade-off, không bảo đảm vượt một universal teacher ceiling. Không coi teacher diversity buộc phải thêm ORM hoặc same lineage khiến ORM vô ích.
- **Available ablation:** ghi MiMo Figure6 có ORM-only, MOPD without outcome rewards và combined curves. Phân biệt các contrasts này với full factorial interaction và những details còn cần để tái lập.
- **GLM stage contract:** bổ sung §3.5 G=1/batch1024, teacher-inference logits so với student-training score, và giữ future backend migration là plan. Không mang config của reasoning RL sang toàn pipeline hoặc hiểu absence of extra ORM term tại cross-stage như absence of outcome rewards ở mọi stage.
- **KL roles:** tách reference penalty, teacher matching và train/infer correction. GLM §3.2 bỏ reference-KL term không có nghĩa §3.5 mất teacher-gap distillation.
- **HLE label:** bảng minh họa cũ ghi HLE “w/ Tool”; sửa thành **w/o Tool** theo MiMo Table7. Giữ số liệu được report, ghi rõ win counts chưa là significance/calibration analysis.

Có 34 guarded field edits và 3 guarded figure-region edits. Prose, six-question quiz, figures và direct source links được đồng bộ. Phần bổ sung của chương chính được đặt trước summary để học theo flow mechanism → analytic example → evidence → summary/quiz.

## Những bài cũ được làm sâu

| Vùng | Phần bổ sung |
|---|---|
| Chương7/6, HF3 | Stage evidence, alpha/advantage scale, opposing local derivatives và phạm vi idealized objectives. |
| RM3/RM4/VR2 | Calibration target khác benchmark rank, winner selection và outcome signal chưa là ground truth. |
| PG3/GR1/GR3 | Singleton teacher gap khác group-standardized reward, shared/separate rollouts và component gradient tracking. |
| KD4/MR4 | Source label/snapshot/engine contracts và teacher-transfer comparison. |
| MR8/MR9/MR10/A2 | Starting-point controls, paired evidence, missing factorial cell và sampler/budget effects. |

KD2/KD5, MC1/ST1, MI1–MI3, PG4/PG5 và TM1/TM2 giữ derivations hiện có. Bảng rà ghi lý do theo ID; không tạo lại các bài chỉ vì một concept xuất hiện thêm trong case study.

## Nguồn và phạm vi suy luận

- [MiMo-V2-Flash v2](https://arxiv.org/html/2601.02780v2), §4.4 Eq.5–9, Figure6 và Table7: giữ reported formulas/results; α/scaling/rollout-sharing hoặc Self schedule chưa được tự điền vào recipe khi nguồn đang đọc chưa chốt.
- [GLM-5 v1](https://arxiv.org/html/2602.15763v1), §3.2–3.5: đọc correction/reference-KL ở reasoning stage, hybrid rewards ở General RL và cross-stage implementation riêng. Không nâng author motivation thành universal recovery guarantee.
- [Yumo Xu](https://yumoxu.notion.site/multi-teacher-on-policy-distillation): synthesis được giữ như secondary context, tách khỏi primary reports.
- [NIST full factorial design](https://www.itl.nist.gov/div898/handbook/pri/section3/pri333.htm) và [effects/interaction](https://www.itl.nist.gov/div898/handbook/pri/section6/pri615.htm): coding convention và giới hạn replication/no residual degrees of freedom của saturated fit. Four synthetic means được tự đặt; không phải MiMo ablation numbers.
- [Dietterich1998 abstract](https://pubmed.ncbi.nlm.nih.gov/9744903/): bối cảnh paired classifier tests; không ghi nhận đã đọc toàn paper hoặc áp recommendation cho mọi benchmark. Paired-SE, exact-binomial-tail và noisy-selection fixtures được tự suy với assumptions riêng.

Không suy actual confidence interval hoặc p-value của Table7 khi thiếu paired rows/run replications. Hai analytic fixtures chưa xác nhận causal mechanism hoặc empirical effect trong frontier models. Báo cáo này không tái lập training curves, benchmarks hoặc source implementation.

## Build và giới hạn xác minh

Snapshot hiện có 249 mục điều hướng, 247 trang nội dung, 245 bài có quiz, 274 ví dụ Python nhúng, 28 GPU scripts và 148 lab Python độc lập. Stage `chapter_seven_v5.py` chạy sau Chương1–6 và trước progress registration; IDs cũ được giữ.

Đã build HTML, đối chiếu catalogue/JSON, lesson links, heading IDs, quiz indices và kiểm cú pháp Python/inline JavaScript. Coverage CSV, review ledger, count expectations và manifest được đồng bộ. Không chạy test suites, lab bodies, browser rendering hoặc model training. Chưa commit hoặc push đợt cập nhật này.
