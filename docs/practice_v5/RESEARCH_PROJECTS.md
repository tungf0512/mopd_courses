# Ba project từ failure mode đến artifact có thể tái lập

Trạng thái bundle: code/protocol/template đã được viết; **chưa chạy** trong lượt cập nhật này theo yêu cầu người dùng. Mọi số trong bài toán toy là dữ liệu giả lập hoặc phép tính định nghĩa sẵn. Chưa có kết quả LLM training, upstream integration hoặc benchmark mới.

## Project A — Tokenizer và mask audit

**Câu hỏi:** pipeline có giữ đúng text/bytes, role boundaries và target supervision khi thay chuỗi Unicode/template không?

Dữ liệu nhỏ gồm tiếng Việt NFC/NFD, whitespace, emoji nhiều code points, literal marker text, user/assistant/tool segments. Khóa normalization policy, tokenizer revision và chat template. Bắt đầu byte codec để kiểm round-trip; khi sang tokenizer thật phải ghi cách special tokens được phép dùng, segmentation và cách mask đi theo labels. Byte codec không thay exact cross-tokenizer distillation.

Baseline là pipeline hiện tại. Đối chứng chỉ đổi một normalization/template/mask rule. Negative control có một mask bị lệch một token. Đầu ra là minimal reproduction, bảng input→IDs→targets→mask, số cases theo taxonomy và explanation. Tiêu chí: mọi claim dựa vào contract/fixture cụ thể; nếu chưa có dataset/model evaluation thì không kết luận accuracy hoặc reasoning tăng.

Mở rộng: audit log-prob alignment giữa rollout/training engines trên cùng IDs; cần nguồn behavior probabilities, decoding config và model version. Không decode/retokenize rồi giả định action spaces còn giống nhau.

## Project B — PPO/GRPO có kiểm soát

**Câu hỏi:** trong một setting đã khóa, thay baseline/normalization làm estimator và chi phí đổi thế nào?

Bước1 dùng `ppo_grpo_one_batch.py` để đọc masks, ratio và reduction; `research_portfolio.py` có fixed-batch gradient diagnostic tại ratio1/beta0. Hai phần này không phải training comparison. Bước2 mới chọn môi trường/model và protocol thực nghiệm khi có điều kiện; khóa prompts, data, max length, samples, reward, initialization và evaluation.

Baselines: no-update, exact/value baseline nếu có, group-centered và group-standardized với std convention rõ. Ablations đổi một yếu tố; báo critic compute/memory và generation/reward cost riêng. Với LLM, budget có thể là tokens, interactions hoặc wall-clock, cần công bố phần việc nằm trong mẫu số. Không dùng cùng steps như một bằng chứng mặc định cùng compute.

Thu raw outputs theo problem IDs, paired task metrics, length/reward distributions, entropy/KL diagnostics và runs/seed phù hợp. Counter-hypotheses: khác budget, reward hacking, checkpoint selection hoặc group composition giải thích kết quả. Một run hoặc một batch không cho kết luận phổ quát rằng PPO/GRPO luôn hơn nhau.

## Project C — Teacher routing và retention

**Câu hỏi:** proxy routing có thật sự chọn supervision hữu ích và giữ các domain cũ dưới cùng budget không?

Toy starter cố ý dùng một scalarθ tạo logitsθ và−θ cho hai domains. Hai success objectives cùng cao bị giới hạn bởi capacity của family này. PhaseA→B và replay minh họa một trade-off do thiết kế; probabilities tính từ sigmoid không phải measured benchmark accuracy. Muốn chuyển sang model thật phải chọn teachers, domains và task metrics riêng.

Baselines: no-update, từng single teacher, fixed mix, rule routing và proxy routing; thêm oracle routing chỉ dùng phân tích khi có labels correctness đáng tin. Ghi query/verifier/token cost. Với retention, lưu ma trận checkpoint×domain, order sensitivity và no-replay/replay dưới budget phù hợp. Báo mean lẫn worst-domain, không dùng teacher score làm thay student evaluation.

Counter-hypotheses: proxy chỉ đo displacement, teacher calibration khác nhau, prompts mới không phủ domain cũ, hoặc optimizer/capacity tạo conflict. Ablation cần phân biệt chúng thay vì đổi đồng thời routing, data schedule và model size.

## Cấu trúc artifact

```text
project/
  README.md                # problem, scope, reproduction instructions
  protocol.json            # hypothesis, locked choices, stopping/selection rule
  config.json              # hyperparameters, seed, data/model/tokenizer revisions
  source_pins.json          # repo SHAs and recipe versions
  data_manifest.json       # source, split, hashes, permissions/limits
  results/                 # raw outputs only after execution; never pre-filled
  analysis/                # scripts producing tables/plots from raw results
  checks/                  # independent correctness contracts and minimal regressions
  REPORT.md                # claim -> evidence, uncertainty, alternatives, limitations
```

Template [PROJECT_PROTOCOL_TEMPLATE.json](PROJECT_PROTOCOL_TEMPLATE.json) và [WRITEUP_TEMPLATE.md](WRITEUP_TEMPLATE.md) có thể sao chép để bắt đầu. Không điền synthetic/example values vào cột measured. Nếu không chạy GPU, nêu rõ CPU/source-only scope.

## Cách tạo artifact toy khi người học chủ động thực hành

Từ repo root:

```bash
.venv/bin/python labs/implementation_v5/research_portfolio.py --output build/my-portfolio-demo
```

Lệnh chưa được chạy trong lượt cập nhật. Khi tự chạy, script tạo ba JSON toy, config và manifest/hash/environment; không gọi framework upstream hoặc tải model. Manifest không phải chữ ký xác nhận một benchmark, chỉ giúp theo dõi các file của lần chạy.

## Review trước khi viết bài công khai

Người khác cần hiểu được câu hỏi, điều kiện, command và kết luận từ repo mà không đọc lịch sử chat. Mỗi claim chính liên kết với raw evidence hoặc source locator; ghi kết quả âm và alternative explanation. Có thể bắt đầu contribution nhỏ bằng documentation, minimal reproduction hoặc regression case; đọc contribution policy của upstream trước khi gửi. Chia sẻ công khai là tùy chọn của người học; bundle này không đăng bài hoặc gửi nội dung thay bạn.
