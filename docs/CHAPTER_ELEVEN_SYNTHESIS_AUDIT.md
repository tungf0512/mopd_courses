# Rà soát Chương 11 · Tổng hợp và kiểm chứng post-training

Làm sâu bài chính Chương11 và các dependencies về retention, evaluation, capstone, objectives và learning transfer. Phạm vi **26 bài hiện có**, mở rộng tại chỗ **14 bài**, giữ12bài với lý do trong [bảng quyết định](../curriculum_data/chapter_eleven_v5/audit_matrix.json). Đây là review theo Chương11, không nhận đã rà mới toàn khóa học.

## Hai bài nền tảng mới

| Bài | Nội dung và ví dụ |
|---|---|
| **SY1 · Retention evidence** | Estimands và experimental units; superiority/practical gain/noninferiority/equivalence; tolerance margins, matching one-sided bounds/TOST; three-domain simultaneous bounds; all-pass intersection-union khác simultaneous intervals; known-Normal power planning. Toy average+.6 nhưng IF chưa qua margin criterion. |
| **SY2 · Selection validity** | Winner's curse, holdout reuse, fixed-family errors, exploratory/confirmatory scopes, nested selection, repeated peeking, unfinished runs và campaign cost.4equal-quality candidates có expected displayed maximum58.75 dù truequalities50;20independent all-null5%tests có any-rejection probability≈.6415. |

Mỗi bài có objectives, prerequisites, worked examples, summary, nguồn, **6 quiz**, **3 Learning Studio prompts** và lab standard library. Main code thay grid-check NumPy bằng stable finite reward–KL gap calculation. Tổng **12 quiz mới, 6 studio prompts và3lab độc lập**; embedded Python tăng2 vì main block thay tại chỗ.

## Những phần làm sâu ở nội dung hiện có

- **Method decision map:** bắt đầu từ demonstrations, preference labels, task rewards, teacher samples/probabilities và budget/interface có thật; tách sampler, objective, estimator, optimizer, routing và deployment conditioning.
- **Reward–KL derivation:** thêm identity J(p)=βlogZ−βKL(p||p*) và gap certificate, support/zero-mass conventions, reward-scale/β và restricted student-family limits. Đây là fixed-context algebra, không là proof LLM optimizer convergence hay measured task transfer.
- **Preservation claims:** nối checkpoint/domain matrices với population/margins/uncertainty. Không dùng no significant difference như equivalence, failed-bound criterion như proof regression, hay positive average như all-domain retention.
- **Selection và capstone:** thêm validation/test/search/stopping ledger, independent confirmation, campaign costs và phân biệt exploratory/source/algebra/model evidence. Giữ failed/unfinished/inconclusive outcomes theo scope đã định.
- **Transfer và nội dung học:** thêm unseen assumption variants và evidence products; build/quiz/self-confidence không tự chứng nhận learning efficacy hoặc research mastery.

Các expansion của related lessons được đặt trước summary khi có; riêng Chương11 đặt trước lab cuối để giảng gap derivation trước code. Không sửa source của stages Chương1–10 ngoài release-supersession metadata.

## Nguồn và kiểm tra

Đọc các phần cần dùng của [Lakens về equivalence](https://doi.org/10.1177/1948550617697177) qua institutional PDF, [NIST Bonferroni](https://itl.nist.gov/div898/handbook/prc/section4/prc473.htm), primary abstract [Dwork et al.](https://proceedings.neurips.cc/paper_files/paper/2015/hash/bad5f33780c42f2588878a9d07405083-Abstract.html) và abstract/metadata [DPO v3](https://arxiv.org/abs/2305.18290v3). [Source review](../curriculum_data/chapter_eleven_v5/source_review.json) giữ rõ phần đã đọc, nguồn không truy cập được và những examples/derivations tự xây.

Snapshot có **258 mục điều hướng, 256 trang nội dung, 254 bài có quiz, 284 ví dụ Python nhúng, 28 GPU scripts và161lab Python độc lập**. Build HTML từ full authoring chain; kiểm tĩnh guarded edits, links/IDs/headings/quiz answer indices, Python AST, inline JavaScript syntax, coverage/ledger, payload order và digests. Cập nhật expected inventory counts và manifest.

**Không chạy test suite, lab, browser rendering, model training hay inference trên data thật. Chưa commit/push.** [Trạng thái snapshot](../curriculum_data/chapter_eleven_v5/release_status.json).
