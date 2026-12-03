# Rà soát và bổ sung nền tảng Reinforcement Learning cho v5

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Ngày: 01/12/2026. Phạm vi: kiến thức nền để đọc, triển khai và đánh giá các nhánh
RL đã xuất hiện trong khóa MOPD; không tuyên bố bao phủ toàn bộ nghiên cứu RL.

## Kết luận rà soát

Bản trước cập nhật có bốn bài R1–R4 khá tốt về MDP, value/advantage, policy gradient
và PPO. Tuy nhiên độ sâu phân bố lệch: nhiều paper critic/LLM RL và offline RL đã
có bài riêng, trong khi một số bước nối nền tảng chỉ được nhắc qua hoặc chưa có.

Việc rà soát đọc cấu trúc và các block của bài, không chỉ tìm từ khóa. Ví dụ R1 đã
có ε-greedy bandit; R2 đã có Bellman, value iteration và công thức GAE. Vì vậy các
bài mới phát triển phần còn thiếu, không coi toàn bộ bandit/DP/GAE là vắng mặt.
Khung đối chiếu chính là [lecture sequence của David Silver](https://davidstarsilver.wordpress.com/teaching/)
và các nguồn tác giả/official ở cuối từng bài.

## Các khoảng trống và bài bổ sung

| Bài mới | Trạng thái trước cập nhật | Kết quả học tập và bằng chứng kiểm tra mới |
|---|---|---|
| R5 — Bandits, UCB, Thompson sampling | R1 có ε-greedy; chưa phát triển uncertainty, UCB hoặc Bayesian posterior sampling | Tính pseudo-regret, posterior Beta; lab kiểm tra bonus và counts |
| R6 — Dynamic programming, GPI | R2 có Bellman/value iteration; chưa thành một bài policy improvement/policy iteration | Giải cùng MDP bằng policy iteration/value iteration; kiểm tra residual và nghiệm chính xác |
| R7 — MC, TD, n-step, TD(λ) | R2 giới thiệu ngắn MC/TD/GAE; thiếu n-step, traces và điều kiện forward/backward view | Tính λ-return, trace trên state lặp lại; phân biệt termination/truncation bằng target số |
| R8 — SARSA, Expected SARSA, Q-learning | SARSA chủ yếu nằm trong roadmap hoặc nhắc ở IQL; thiếu bài tabular control | Tính ba targets từ cùng transition; giải thích behavior/target và điều kiện GLIE/coverage |
| R9 — Function approximation, DQN, Double DQN | Có tên DQN và deadly triad ở phần tổng quan/offline RL; thiếu cơ chế nền hoàn chỉnh | Tách replay, target network, semi-gradient và selection/evaluation; kiểm tra batch có terminal |
| R10 — Actor–critic, GAE và episode masks | Có GAE và nhiều critic papers; thiếu đường nối từ TD prediction tới actor/critic loss | Kiểm tra λ endpoints, stop-gradient và bootstrap/trace masks qua reset |
| R11 — Continuous control, DDPG, TD3, SAC | Có TD3+BC và tên SAC; thiếu nền continuous/max-entropy control | So cơ chế TD3 với Double DQN; kiểm tra soft policy/log-sum-exp và deterministic gradient |
| R12 — POMDP, belief và memory | Có agent memory, latent world models và privileged critic; thiếu formalism belief | Bayes filter qua một/hai observations, state aliasing và impossible-observation guard |
| R13 — Reward design và potential shaping | Có reward hacking/PRM; thiếu định lý shaping và boundary conditions | Tự suy ra telescoping; kiểm tra policy ordering và counterexample per-step bonus |
| R14 — Evaluation, trajectory/per-decision IS | Có khoa học đánh giá ở MR9 và action ratio trong R4; chưa phân biệt đầy đủ OPE/occupancy/support | Liệt kê toàn bộ trajectories để kiểm tra IS/PDIS; kiểm tra support và ESS; tách seed/episode uncertainty |

Mỗi bài có ba learning outcomes, prerequisites, 4–5 mục giải thích, công thức
có diễn giải, một ví dụ NumPy độc lập với numerical assertions, ba câu quiz có
lời giải, ba lời dẫn Learning Studio riêng theo chủ đề và nguồn gốc.
Các lớp Preflight, Scaffolding, Pause & Predict, Delayed Review của v5 tự áp dụng.

Lộ trình đọc gợi ý: R1 → R2 → R5 → R6 → R7 → R8 → R9 → R3 → R10 → R4 →
R11 → R12 → R13 → R14. Giữ R1–R4 và ID cũ để không phá liên kết/ghi chú đang có.
Roadmap giai đoạn 2 đã trỏ tới phạm vi R1–R14. R4 cũng đã sửa diễn giải action
ratio: PPO surrogate không tự hiệu chỉnh toàn bộ state occupancy của policy mới.

## Nguồn nội dung và quy trình build

- Nội dung có cấu trúc: `source_and_tests/rl_fundamentals_content.py`.
- Ví dụ có thể chạy riêng: `labs/rl_fundamentals/r05_*.py` đến `r14_*.py`.
- Builder gọi `extend_rl_fundamentals_v5.py` sau phần Learning Science và patch cũ.
- Code trong HTML được đọc trực tiếp từ file lab khi build, tránh hai bản khác nhau.
- `curriculum_data/MOPD_Learning_Science_v5_Coverage.csv` có 125 dòng; ba prompt
  của mỗi bài mới khớp nội dung `studioPrompts`.
- HTML hiện có 127 mục điều hướng: 125 trang nội dung, welcome và glossary.
- Các bản lưu lịch sử v0–v4 giữ nguyên.

## Quy tắc bộ đếm tiến độ

Bộ đếm dùng **123 bài có quiz** sau khi đăng ký đầy đủ HS, LS và R5–R14.
Welcome, roadmap, resources và glossary vẫn điều hướng được nhưng không nằm trong
cả tử số lẫn mẫu số hoàn thành. Vì thế 123 không phải một cách đếm khác của
125 trang nội dung: hai trang nội dung roadmap/resources không có quiz.

`LEARNING_IDS` được tạo sau khi chèn các chương; `LEARNING_SET` dùng thống nhất
khi đánh dấu hoàn thành, đọc dữ liệu completed và xuất snapshot. Tỷ lệ chỉ đếm
intersection với tập bài hợp lệ. Dữ liệu cũ có welcome/ID đã xóa/duplicate được
lọc khi đọc; vị trí đọc vẫn chấp nhận cả trang phụ trợ, và hai kho ghi chú v4/v5
không bị xóa hay thay schema.

Test hồi quy đã thất bại trên HTML trước sửa vì HS/LS không nằm trong
`LEARNING_IDS`. Sau sửa, tests kiểm tra cả desktop/mobile:

1. HS và LS đều nằm trong inventory tiến độ, trang phụ trợ không nằm trong đó.
2. Làm quiz HS/LS tăng bộ đếm đúng và giữ qua reload.
3. Dữ liệu cũ không làm tăng sai số đếm, vẫn giữ vị trí đọc và ghi chú.
4. Hoàn thành mọi bài hợp lệ cho đúng 100%, kể cả khi input có ID phụ trợ/ID cũ.

## Tài liệu gốc đã đối chiếu

- [David Silver — RL lectures 3, 4, 5, 6, 9](https://davidstarsilver.wordpress.com/teaching/):
  DP, prediction/control, function approximation và exploration.
- [DQN — Mnih et al., Nature 2015](https://storage.googleapis.com/deepmind-media/dqn/DQNNaturePaper.pdf).
- [Double DQN — van Hasselt et al., AAAI 2016](https://arxiv.org/abs/1509.06461).
- [GAE — Schulman et al.](https://arxiv.org/abs/1506.02438).
- [A3C — Mnih et al., ICML 2016](https://proceedings.mlr.press/v48/mniha16.html).
- [TD3 — Fujimoto et al., ICML 2018](https://proceedings.mlr.press/v80/fujimoto18a.html).
- [SAC — Haarnoja et al., ICML 2018](https://proceedings.mlr.press/v80/haarnoja18b.html)
  và [official implementation guide](https://spinningup.openai.com/en/latest/algorithms/sac.html).
- [POMDP — Kaelbling, Littman & Cassandra, CS-96-08](https://cs.brown.edu/research/pubs/techreports/reports/96/cs96-08.pdf):
  bản technical report năm 1996, tiền thân bài AIJ 1998; không gán ngày 1998 cho PDF này.
- [Potential shaping — Ng, Harada & Russell, ICML 1999](https://people.eecs.berkeley.edu/~russell/papers/icml99-shaping.pdf).
- [Off-policy evaluation — Precup, Sutton & Singh, ICML 2000](https://web.eecs.umich.edu/~baveja/Papers/OffPolicy.pdf).
- [RL evaluation — Agarwal et al., NeurIPS 2021](https://proceedings.neurips.cc/paper_files/paper/2021/hash/f514cec81cb148559cf475e7426eed5e-Abstract.html).
- [Farama — Handling Time Limits](https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/).

Ví dụ số là nội dung giảng dạy tự viết, không phải bản sao benchmark hoặc chứng
minh rằng một thuật toán luôn tốt hơn. Track tập trung vào discounted/episodic
RL; average-reward chỉ được định hướng khi phân biệt objective. Các chủ đề chuyên
sâu như constrained/safe RL, distributional RL, options/hierarchical RL và inverse
RL có thể trở thành track tiếp theo, không được coi là đã dạy đầy đủ bởi cập nhật này.
