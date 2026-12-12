# Rà sâu nền tảng RLHF HF1–HF7

Snapshot **12/12/2026** làm sâu cả bảy bài hiện có. Kiến thức bổ sung đi vào chính HF1–HF7; các phần RM/PG/DPO chuyên sâu được nối bằng link để người học tiếp tục đúng mạch. Không thêm lesson ID hoặc thay bộ đếm tiến độ.

| Bài | Trọng tâm bổ sung |
|---|---|
| HF1 | Mục tiêu/người chấm/labels/policy, loại feedback và likelihood, phân phối prompt/candidate/rater, bất đồng giữa nhóm, quality floor và provenance theo descendants |
| HF2 | Reward estimation so với downstream decision, input/EOS contract, disconnected comparison graph, logistic separation, symmetric label noise và calibration theo event/population |
| HF3 | Contextual bandit so với hội thoại nhiều lượt, KL direction/prefix law/support, nats/bits, đạo hàm KL, frozen rollout surrogate, reward offset/token fee và retention/replay |
| HF4 | Response reward so với prefix value, bootstrap/GAE trace masks, baseline độc lập action, own-sample centering/leave-one-out, token denominators và KL diagnostics |
| HF5 | Filtering đổi prompt population, retry budget, threshold/best-of-N/exact rejection sampling, exploit exposure và generator/scorer/deployment lineage |
| HF6 | Hard/soft labels và valid-label coverage, đảo vị trí theo candidate identity, correlated judge errors, principle priority/constraints và feedback ancestry |
| HF7 | Opponent/population/controller của win rate, missing outcomes, judge noise, zero failures, paired prompt/rater/training-seed uncertainty và length-adjusted estimands |

## Những điểm dễ nhầm được giải thích kỹ hơn

HF1 dùng ví dụ hai nhóm có xác suất preference khác nhau để cho thấy thay đổi rater mixture có thể đảo ý nghĩa của aggregate label. HF2 tách ranking, probability calibration và reward scale: comparison graph không kết nối có thể có nhiều offset riêng; toàn thắng trong logistic likelihood có thể không có finite minimizer. Nhãn nhiễu đối xứng chỉ cho công thức attenuation khi đúng các assumptions đã nêu.

HF3 giải thích **β_bits = β_nats ln 2** để cùng một objective khi đổi log base. Một bound KL trung bình không tự tạo cùng bound ở từng prompt. Reward offset theo prompt có thể triệt tiêu trong objective lý tưởng, nhưng phí cho từng token đổi ưu tiên độ dài. Phần đạo hàm nêu rõ điều kiện của expected score gradient và giới hạn của frozen rollout rewards khi reuse/clipping.

HF4 tách **bootstrap mask** khỏi **GAE trace mask**: một timeout có thể bootstrap nhưng vẫn phải chặn trace qua episode reset. Ví dụ B=2 cho thấy dùng mean chứa chính sample đang xét tạo hệ số khác leave-one-out trong bài toán IID bandit cụ thể. Reduction qua token/microbatch cũng được tính tay để thấy vì sao denominator quyết định trọng số. Các điểm này được nối sang phần policy gradients, thay vì gọi một toy loss là toàn bộ PPO trainer.

HF5 cho thấy lọc một lượt có thể đổi prompt mixture từ 50/50 thành 90/10; retry theo prompt lại có cost và failure rate phụ thuộc acceptance. Exact exponential rejection được dẫn xuất riêng, có reward upper bound và support assumptions; không đồng nhất nó với threshold filtering hay best-of-N. Ví dụ exploit hiếm dùng giả thiết thứ hạng rõ ràng, không là quy luật thực nghiệm phổ quát.

HF6 tách probability thuộc tập label hợp lệ khỏi probability có điều kiện trong tập ấy. Khi đảo vị trí, kết quả phải map về cùng candidate trước khi lấy trung bình. Ba judges có accuracy 0.9 chỉ đạt majority accuracy 0.972 dưới giả thiết độc lập; shared errors có thể giữ accuracy ở 0.9. Phạm vi CAI gốc giữ đúng sự phối hợp human helpfulness và AI harmlessness. [CAI](https://arxiv.org/html/2212.08073v1), [RLAIF](https://arxiv.org/html/2309.00267v3), [LLM-as-a-Judge](https://arxiv.org/html/2306.05685v4).

HF7 không để missing judgments biến mất khỏi denominator. Khoảng [70/120, 90/120] trong ví dụ là **identification interval**, không phải confidence interval từ sampling. Công thức zero-failure chỉ áp dụng với IID Bernoulli và fixed-n đã nêu; không là posterior hay chứng nhận an toàn. Raw win rate và length-adjusted score trả lời hai estimands khác nhau. [Summarization, Appendix F](https://arxiv.org/html/2009.01325v3).

## Nội dung và hoạt động học

| Bài | Số từ giải thích trước → sau | Tổng câu quiz |
|---|---:|---:|
| HF1 | 1357 → 2151 | 9 |
| HF2 | 1134 → 1838 | 9 |
| HF3 | 1324 → 1977 | 9 |
| HF4 | 1101 → 1754 | 9 |
| HF5 | 1338 → 1940 | 9 |
| HF6 | 1395 → 2013 | 9 |
| HF7 | 1402 → 2133 | 9 |

Số từ chỉ theo dõi độ sâu biên soạn, không chứng nhận tính đúng hoặc hiệu quả học. Có **57 guarded field edits**, **35 câu quiz mới**, **21 studio prompts được cập nhật** và **7 worksheets standard-library mới**. Giữ 27 câu quiz cũ, làm rõ wording một câu về true terminal value. Bảy worksheet cũ được giữ nguyên; sau cập nhật mỗi bài có chín câu quiz.

Worksheets mới ở `labs/rlhf_depth_v5/`: `feedback_population.py`, `reward_noise_identification.py`, `objective_units_gradient.py`, `ppo_masks_baselines.py`, `selection_laws.py`, `judge_protocol.py`, `evaluation_missingness.py`. Chúng trình bày finite examples để người học thay số và đối chiếu assumptions; không gọi learned model hoặc judge API.

Giữ khối tương tác của mỗi bài và làm rõ cách đọc: Bradley–Terry là mô hình xác suất cho feedback, KL lab dùng student=policy/teacher=reference, PPO chỉ mô phỏng một surrogate term, best-of-N/Goodhart là constructions giả định, evidence lab dùng known-Normal SE chứ không thay estimator cho binary/clustered labels. Giữ nguyên **8 panel video/slides Nathan Lambert**, gồm các link và nội dung hướng dẫn xem. Summary/nguồn chính/quiz được đặt sau toàn bộ nội dung giảng; các panel video được giữ tại vị trí cũ.

## Nguồn và phạm vi xác minh

Đối chiếu selected passages trong [InstructGPT](https://arxiv.org/html/2203.02155v1), [RLHF limitations](https://arxiv.org/html/2307.15217v2), [DPO](https://arxiv.org/html/2305.18290v3), [Reward Overoptimization](https://arxiv.org/html/2210.10760v1), [RewardBench](https://arxiv.org/html/2403.13787v2), cùng các nguồn AI feedback/evaluation ở trên. Phần regularization và baseline còn dùng [RLHF Book: Regularization](https://rlhfbook.com/c/15-regularization) và [Policy Gradients](https://rlhfbook.com/c/06-policy-gradients). Danh sách passages và access limits ở `curriculum_data/rlhf_depth_v5/source_review.json`. Không khẳng định đã rà toàn bộ proofs/implementations, chạy lại paper results hoặc xem hết các video.

Đã build HTML và kiểm tĩnh Python AST, inline JavaScript syntax, guarded fields/payload/stage order, lesson/heading IDs, quiz indices, internal links, source/video preservation và inventories. Catalogue chỉ thay HF1–HF7. **Không chạy tests, worksheets, GPU snippets, model training, judge API, human evaluation, browser rendering hoặc GitHub Pages.** Các ví dụ số là teaching constructions, không phải kết quả thực nghiệm mới.

Snapshot: **272 navigation entries, 270 trang nội dung, 268 bài có quiz, 324 Python examples nhúng, 28 GPU scripts, 202 standalone Python labs và 282 khối tương tác thuộc 65 models**. Stage `source_and_tests/rlhf_depth_v5.py` áp sau `world_models_v5.py` và trước progress registration; nguồn authoring ở `curriculum_data/rlhf_depth_v5/`. Build đọc và nhúng worksheet source, không thực thi worksheet.
