# Rà soát nền tảng distillation, OPD và MOPD — 02/12/2026

> Hồ sơ đợt cập nhật trước. Bản hiện tại có 200 trang nội dung/198 bài có quiz; xem [Optimization/Backpropagation/Normalization](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md). Số liệu và kết quả bên dưới giữ theo snapshot gốc.

Snapshot: `v5-distillation-foundations-2026-12-02`. Baseline: bản HF1–HF7 đã commit trước đó với 144 mục điều hướng, 142 trang nội dung và 140 bài có quiz. Đã bổ sung source và build HTML; **không chạy test suite, browser tests, lab scripts hoặc training** theo yêu cầu.

## Kết quả rà soát

Phần hiện có đã phủ nhiều chủ đề: MR1 có taxonomy/temperature/DAgger; MR2 có state-source × divergence và sequence occupancy; MR3–MR6 có budget, reliability, optimizer conflict và target design; MR7/MR11–MR14 có tokenizer/access/privileged teacher/support/logit-gap objectives; MR8–MR10 có retention/evaluation/research. Những chủ đề này được đánh dấu **đã có hoặc có một phần**, không bị coi là vắng mặt chỉ vì thiếu một từ khóa.

Khoảng trống chính là các phép suy và hợp đồng đủ cụ thể để đi từ công thức tới implementation đúng. Đã thêm 5 bài KD1–KD5 trước bài OPD, giữ các ID cũ và dẫn từ roadmap, OPD/MOPD cùng các bài MR liên quan. [Audit matrix](../curriculum_data/distillation_v5/audit_matrix.json) ghi bằng chứng theo bài/heading và phần còn thiếu.

| Bài mới | Nền tảng được làm đầy đủ hơn | Bằng chứng người học cần tạo |
|---|---|---|
| KD1 — Soft targets, CE/KL, temperature | CE−entropy; hard/soft targets; T² gradient; log-space/offset/reduction | Tính hai-token losses và suy T(pT−qT) với assumptions rõ |
| KD2 — OPD gradients và sparse losses | Direct logits/score gradients; hai bẫy autodiff; local/sequence/occupancy; MOPD generalized sparse Eq.5 | So đúng các computational graphs và ba sparse objectives trên cùng fixture |
| KD3 — Nhiều teacher | Arithmetic/geometric KL identities; common support; sequence/token mixture và posterior teacher weights | Tính targets [0,55;0,45] và [0,6;0,4]; giải ví dụ AA/BB |
| KD4 — Teacher scoring contract | Causal shift/mask/EOS; access/cost; eval/no_grad; frozen/live Self; privileged context; cache/staleness | Bảng prediction positions và metadata/scoring contract không lẫn teacher target với behavior log-probs |
| KD5 — Capacity và transfer | Constrained-family projections; approximation/coverage/optimization; task metrics và teacher contribution | Suy pF/pR của family không khớp được teacher và thiết kế transfer evaluation |

Mỗi bài có mục tiêu/prerequisite, giải thích, ví dụ tính tay, lab CPU standard-library, nguồn, 4 câu quiz có giải thích và 3 prompt Learning Studio. Tổng thêm **5 bài, 5 lab, 20 câu quiz, 15 prompt**. Mỗi bài khoảng **1.004–1.208 đơn vị whitespace** nội dung giải thích, không tính code, quiz, heading, mục tiêu, summary hay danh sách nguồn. Độ dài chỉ giúp nhận diện bài quá ngắn, không chứng nhận độ đúng hoặc khả năng học.

Ví dụ đáng chú ý: cùng một subset singleton, generalized sparse loss khoảng 0,0650, full reverse KL khoảng 0,2231 và renormalized restricted KL bằng 0. Bỏ các hạng−p+q còn có thể đổi dấu gradient tọa độ đầu trong fixture. Các phép tính được tự suy/đọc ở mức tác giả; lab chưa thực thi và không phải kết quả huấn luyện model.

## Chỉnh nội dung OPD/MOPD và nguồn

Có **75 chỉnh sửa có guard** trong OPD, MOPD và các reference entries ở KL/IcePop. Đây là số leaf/object edits, gồm wording, quiz, công thức/heading và thư mục nguồn, không phải 75 lỗi toán độc lập. [Chi tiết old/new/reason](../curriculum_data/distillation_v5/related_corrections.json).

- OPD không được định nghĩa duy nhất là đổi một dòng advantage trong GRPO. Tách GKD conditional losses, sampled-token score surrogates và MiniLLM sequence estimator.
- Một sampled log-ratio khác KL kỳ vọng và khác full sequence gradient. Stop-gradient áp lên toàn coefficient của surrogate đã định; teacher frozen thôi chưa mô tả đủ computational graph.
- G=1 tính được coefficient không có nghĩa một sample đủ chính xác hoặc luôn tối ưu throughput. On-policy prefixes giảm một dạng mismatch nhưng không tự loại mọi exposure/coverage problem.
- Teacher forcing/scoring có chi phí theo model, length và payload; không bảo đảm một lượt forward vật lý hay tỷ lệ rẻ hơn generation cố định cho mọi hệ thống.
- Multi-teacher, hard routing hoặc Self không bảo đảm giữ mọi capability. Frozen snapshot, EMA và live same-context teacher là các thiết kế khác nhau; lịch chưa công bố không được tự suy thành fact.
- Sửa ví dụ bandit dùng expected-reward baseline thay cho mean chứa chính sample; phân biệt xác suất lý thuyết với output optimizer chưa chạy.
- Optimum teacher·exp(αR) được trình bày như nghiệm objective distribution lý tưởng với assumptions, không là equivalence vô điều kiện của mọi implemented token advantage hoặc neural trainer.
- Tách paper phương pháp MOPD của Ma và cộng sự khỏi bài tổng hợp case studies của Yumo Xu; bổ sung các liên kết tác giả bị thiếu. Đã đối chiếu riêng Table 7 và §4.4 của MiMo-V2-Flash; chưa tái lập hoặc audit toàn bộ các bảng benchmark frontier.

MR2/MR4 đã có các caveats quan trọng trước đợt này; KD2/KD3 mở rộng bằng derivation và arithmetic thay vì tuyên bố những ý đó hoàn toàn mới. Các bài MR nâng cao được giữ để học sâu hơn sau cụm KD.

## Nguồn và video

Nguồn primary chính: Hinton KD, GKD, MiniLLM, MOPD của Ma, Table 7/§4.4 của MiMo-V2-Flash; nguồn implementation first-party Thinking Machines Lab; official PyTorch2.15 và Transformers docs cho loss/grad modes/indexing. [Source review](../curriculum_data/distillation_v5/source_review.json) ghi phạm vi đọc và giới hạn. Các identities pooling, projection và số liệu toy là phần giảng dạy tự suy, không gán thành benchmark của papers.

Tái sử dụng Lecture0 của Nathan Lambert cho nền CE/KL ở KD1, Lecture7 cùng Q&A đính chính cho KD2. Không suy đoán video IDs/timestamps hoặc nói video đã trình bày toàn bộ các dẫn xuất mới. Tổng toàn khóa hiện 38 bài gắn video với 43 vị trí bài giảng; các bài KD khác có paper/docs làm nguồn chính. [Video guide](NATHAN_LAMBERT_VIDEO_GUIDE.md) · [Mapping KD](../curriculum_data/distillation_v5/video_mapping.json). Chưa xác nhận playback hoặc xem toàn bộ từng video.

## Artifact và trạng thái

- [KD1–KD2](../curriculum_data/distillation_v5/distributions_estimators.md), [KD3–KD5](../curriculum_data/distillation_v5/mixtures_contracts_capacity.md), [5 lab](../labs/distillation_v5/).
- [Inventory](../curriculum_data/distillation_v5/inventory.json): **149 mục điều hướng, 147 trang nội dung, 145 bài có quiz**; 173 code examples nhúng, 28 GPU scripts và 47 standalone Python labs toàn repo.
- CSV coverage/review, review ledger, manifest và số lượng kỳ vọng trong tests đã đồng bộ; tests không chạy.
- Build stage `source_and_tests/distillation_curriculum_v5.py` chạy sau RLHF foundations và trước khi tính `LEARNING_IDS`. Python authoring transform và browser registration có guards theo nội dung cũ; build chỉ nhúng payload/code, không chạy lab hoặc inline JavaScript.

Đã build [HTML v5](../latest/mopd-course-research-edition-v5-learning-science.html), parse Python/JSON, kiểm cú pháp inline JavaScript và diff whitespace. Đây là kiểm tra source/build/cú pháp; không xác nhận runtime rendering, lab outputs hay model-training results. [Release status](../curriculum_data/distillation_v5/release_status.json) ghi rõ scope. Các báo cáo PASS của snapshot cũ không tự áp dụng cho bản mới; không tuyên bố bao quát mọi công trình distillation hoặc chứng minh transfer toàn diện.
