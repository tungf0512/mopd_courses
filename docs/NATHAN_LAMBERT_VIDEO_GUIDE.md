# Video Nathan Lambert theo bài học v5

Đối chiếu ngày02/12/2026 qua [course chính thức](https://rlhfbook.com/course) và source tác giả tại commit `16032332a01bf2eaf9d5cee61ba1344cae68f8cc`. Link mở YouTube trực tiếp; slides nằm trên website tác giả. Chưa xem toàn bộ video hoặc xác nhận playback. Mục tiêu xem/câu hỏi trong HTML là gợi ý giảng dạy của khóa MOPD.

## 1. Bản đồ theo bài học

| Bài MOPD | Video phù hợp | Mục tiêu xem |
|---|---|---|
| 1 · Nền tảng | [Lecture 1](https://www.youtube.com/watch?v=o6l6tJQgUg4) | đặt RLHF/RLVR trong chuỗi post-training |
| F2 · MLE & Information Theory | [Lecture 0](https://www.youtube.com/watch?v=MMDNaeIFVy8) | ôn cross-entropy và KL trước khi đọc loss |
| B4 · SFT & LoRA | [Lecture 2](https://www.youtube.com/watch?v=4gIwiSPmQkU); [Lecture 13](https://www.youtube.com/watch?v=xECWRYBxq1E) | nối instruction tuning với reward modeling và lọc phản hồi; mở rộng tùy chọn về mục tiêu hành vi và character sau phần SFT |
| B6 · Reward & reward hacking | [Lecture 2](https://www.youtube.com/watch?v=4gIwiSPmQkU); [Lecture 8](https://www.youtube.com/watch?v=Y2tv5vuaxFs); [Lecture 9](https://www.youtube.com/watch?v=y04JhXpiI4s) | đối chiếu học reward từ preference với reward kiểm được; xem nguồn gốc và giới hạn của preference data; nối reward over-optimization với audit độc lập |
| F3 · Gradient Estimation | [Lecture 3](https://www.youtube.com/watch?v=K_Sj_-1BUMM) | đọc score-function gradient trong ngữ cảnh LLM |
| R3 · Policy Gradient | [Lecture 3](https://www.youtube.com/watch?v=K_Sj_-1BUMM) | nối policy-gradient theorem với phản hồi nhiều token |
| R4 · PPO | [Lecture 4](https://www.youtube.com/watch?v=i-AIMpZHgeg) | đối chiếu PPO/advantage với cách triển khai loss |
| 2 · GRPO | [Lecture 4](https://www.youtube.com/watch?v=i-AIMpZHgeg) | chú ý aggregation, masks và phiên bản dữ liệu |
| S6 · DPO | [Lecture 6](https://www.youtube.com/watch?v=6g6b4gvO-y0) | theo diễn giải DPO và kiểm lại assumptions của derivation |
| 4 · Reverse vs Forward KL | [Lecture 10](https://www.youtube.com/watch?v=IwpYxANrpUs) | đặt KL regularization trong bài toán tổng quát hóa |
| 3 · GRPO → OPD | [Lecture 7](https://www.youtube.com/watch?v=6nyJ8y8ghsE) | liên hệ on-policy distillation với AI feedback |
| MR1 · KD: nền tảng | [Lecture 7](https://www.youtube.com/watch?v=6nyJ8y8ghsE) | đặt distillation vào hệ sinh thái synthetic data |
| MR2 · KL & on-policy states | [Lecture 7](https://www.youtube.com/watch?v=6nyJ8y8ghsE) | đọc khác biệt giữa KL tại một state và sampled log-ratio |
| MR4 · Teacher routing | [Lecture 8](https://www.youtube.com/watch?v=Y2tv5vuaxFs) | đặt câu hỏi về diversity và chất lượng feedback |
| MR8 · Forgetting & retention | [Lecture 10](https://www.youtube.com/watch?v=IwpYxANrpUs) | tìm giả thuyết về regularization và retention để kiểm tra |
| MR9 · Evaluation science | [Lecture 12](https://www.youtube.com/watch?v=dFafQmClYq4) | đối chiếu cách xây evaluator với bằng chứng cần báo cáo |
| N6 · Reasoning LLM | [Lecture 5](https://www.youtube.com/watch?v=o4AB5xHIDdM) | nối reasoning models với RLVR và inference-time compute |
| FW3 · Framework post-training | [Lecture 4](https://www.youtube.com/watch?v=i-AIMpZHgeg) | đọc implementation với câu hỏi về reduction và async data |
| U5 · Phần thưởng "giả" | [Lecture 9](https://www.youtube.com/watch?v=y04JhXpiI4s) | đọc reward hacking qua phép đo ngoài reward training |
| A5 · ReAct · Toolformer · Reflexion | [Lecture 11](https://www.youtube.com/watch?v=GMry2DzC304) | nối tool calls, harness và vòng hành động của agent |
| U18 · Search agent bằng GRPO | [Lecture 11](https://www.youtube.com/watch?v=GMry2DzC304) | đặt reward của search agent trong harness cụ thể |
| A6 · Agent evaluation | [Lecture 12](https://www.youtube.com/watch?v=dFafQmClYq4) | đặt agent benchmarks trong evolution của evaluation |
| VR1 · RLVR: Mục tiêu & feedback | [Lecture 5](https://www.youtube.com/watch?v=o4AB5xHIDdM) | đặt định nghĩa RLVR cạnh các ví dụ reasoning models |
| VR2 · Verifier: Toán · Code · Proof | [Lecture 11](https://www.youtube.com/watch?v=GMry2DzC304) | hiểu harness của task có tools và phần môi trường kiểm kết quả |
| VR3 · Dữ liệu & Recipe RLVR | [Lecture 2](https://www.youtube.com/watch?v=4gIwiSPmQkU); [Lecture 5](https://www.youtube.com/watch?v=o4AB5xHIDdM) | nối SFT/rejection sampling với đồ thị dữ liệu của recipe; đối chiếu R1-Zero và recipe nhiều giai đoạn |
| VR4 · RLOO · ReMax · GRPO · PPO | [Lecture 3](https://www.youtube.com/watch?v=K_Sj_-1BUMM) | kiểm baseline và điều kiện của score gradient |
| VR5 · Rollout · DAPO · Ổn định | [Lecture 4](https://www.youtube.com/watch?v=i-AIMpZHgeg) | kiểm masks, aggregation và rollout implementation |
| VR6 · Đánh giá RLVR & Capstone | [Lecture 12](https://www.youtube.com/watch?v=dFafQmClYq4) | kết nối audit checker với evaluation protocol |
| C1 · RLVR & pass@k | [Lecture 5](https://www.youtube.com/watch?v=o4AB5xHIDdM) | có bối cảnh reasoning trước khi đọc tranh luận pass@k |

## 2. Danh mục video và slides

| Bài giảng | Chủ đề | Slides |
|---|---|---|
| [Lecture 0](https://www.youtube.com/watch?v=MMDNaeIFVy8) | The ML Foundations of LLM Post-Training | [Slides](https://rlhfbook.com/teach/course/lec0-prereq-review/) |
| [Lecture 1](https://www.youtube.com/watch?v=o6l6tJQgUg4) | Overview | [Slides](https://rlhfbook.com/teach/course/lec1-chap1-3/) |
| [Lecture 2](https://www.youtube.com/watch?v=4gIwiSPmQkU) | IFT, Reward Models, & Rejection Sampling | [Slides](https://rlhfbook.com/teach/course/lec2-chap4-5-9/) |
| [Lecture 3](https://www.youtube.com/watch?v=K_Sj_-1BUMM) | RL Motivation & Math | [Slides](https://rlhfbook.com/teach/course/lec3-chap6-p1/) |
| [Lecture 4](https://www.youtube.com/watch?v=i-AIMpZHgeg) | RL Implementation & Practice | [Slides](https://rlhfbook.com/teach/course/lec4-chap6-p2/) |
| [Lecture 5](https://www.youtube.com/watch?v=o4AB5xHIDdM) | The Rise of Reasoning Models | [Slides](https://rlhfbook.com/teach/course/lec5-chap7/) |
| [Lecture 6](https://www.youtube.com/watch?v=6g6b4gvO-y0) | Direct Preference Optimization | [Slides](https://rlhfbook.com/teach/course/lec6-chap8-dpo/) |
| [Lecture 7](https://www.youtube.com/watch?v=6nyJ8y8ghsE) | Synthetic Data and Modern Post-training Methods | [Slides](https://rlhfbook.com/teach/course/lec7-chap12-synthetic-data/) |
| [Q&A 2](https://www.youtube.com/watch?v=gB-bYUECpzE) | Reader questions, lec. 5-7 | [Slides](https://rlhfbook.com/teach/course/qa-02/) |
| [Lecture 8](https://www.youtube.com/watch?v=Y2tv5vuaxFs) | On "Preferences" and Preference Data | [Slides](https://rlhfbook.com/teach/course/lec8-chap10-11-preferences/) |
| [Lecture 9](https://www.youtube.com/watch?v=y04JhXpiI4s) | Over-Optimization and RLHF's Bad Reputation | [Slides](https://rlhfbook.com/teach/course/lec9-chap14-appb-overoptimization/) |
| [Lecture 10](https://www.youtube.com/watch?v=IwpYxANrpUs) | Regularization in RL, Why RL Generalizes, and Why SFT Forgets | [Slides](https://rlhfbook.com/teach/course/lec10-chap15-regularization/) |
| [Lecture 11](https://www.youtube.com/watch?v=GMry2DzC304) | Tool Use, Function Calling and The Road to Agents | [Slides](https://rlhfbook.com/teach/course/lec11-chap13-tools/) |
| [Lecture 12](https://www.youtube.com/watch?v=dFafQmClYq4) | The Evolution of Frontier Model Evaluation | [Slides](https://rlhfbook.com/teach/course/lec12-chap16-evals/) |
| [Lecture 13](https://www.youtube.com/watch?v=xECWRYBxq1E) | An Introduction to Character Training | [Slides](https://rlhfbook.com/teach/course/lec13-chap17-character/) |

## 3. Đính chính cần đọc cùng

- Lecture0: KL là divergence, không phải metric; xem Q&A2 phần đính chính của tác giả.
- Lecture2: với nhiều preference pairs, tối đa likelihood tương ứng tổng log-probability, không phải tổng probability từng mẫu.
- Lecture7: log-ratio của một action student-sampled là một Monte Carlo estimate của reverse KL tại state; không đồng nhất từng mẫu với toàn kỳ vọng hoặc toàn gradient OPD.

[Q&A2](https://www.youtube.com/watch?v=gB-bYUECpzE) · [Slides đính chính](https://rlhfbook.com/teach/course/qa-02/). Các ghi chú này được đặt cạnh video liên quan trong HTML.

[Mapping machine-readable và pinned source từng bài](../curriculum_data/rlvr_v5/nathan_lambert_videos.json).
