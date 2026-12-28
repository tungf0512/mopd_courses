# Bài mới, phần đào sâu và hoạt hình · 22–28/12/2026

## Các biến thể của OPD · 28/12/2026

11 bài, đứng sau KC3 và trước chương RLVR. Cùng khuôn với các bài khác: ví dụ tính tay, lab, hoạt cảnh có bản phẳng và bản 3D, sân chơi, 6 câu quiz có phản hồi cho từng đáp án sai, bảng ký hiệu và bài code.

| Bài | Nội dung | Bài báo |
|---|---|---|
| OV1 | Bản đồ: hai dạng công thức, sáu núm vặn | tổng hợp |
| OV2 | Ai viết tiền tố, hỏi teacher ở đâu | [Semi-OPD](https://arxiv.org/abs/2610.11291), [SR-OPD](https://arxiv.org/abs/2610.02678), [DIAL-OPD](https://arxiv.org/abs/2610.11659) |
| OV3 | Tính trên phần nào của từ vựng | [SparseOPD](https://arxiv.org/abs/2609.34386), [khác tokenizer](https://arxiv.org/abs/2610.08448) |
| OV4 | Chiều và dạng của KL theo từng chỗ | [EOPD](https://arxiv.org/abs/2603.07079), [DrOPD](https://arxiv.org/abs/2610.19572), [O³PD](https://arxiv.org/abs/2611.02112), [entropy](https://arxiv.org/abs/2610.03529), [kỹ năng và kiến thức](https://arxiv.org/abs/2610.09639) |
| OV5 | Teacher có hợp với tiền tố của student không | [Rethinking OPD](https://arxiv.org/abs/2604.13016), [Prep-OPD](https://arxiv.org/abs/2610.04950) |
| OV6 | Nhiều teacher, và checkpoint cũ làm thầy | [MOPD-Router](https://arxiv.org/abs/2609.30837), [Agentic-OPD](https://arxiv.org/abs/2611.12799), [MOPD](https://arxiv.org/abs/2606.30406), [giới hạn tổng quát hóa](https://arxiv.org/abs/2611.05609) |
| OV7 | Tự chưng cất với lời giải mẫu | [OPSD](https://arxiv.org/abs/2601.18734), [BOPD](https://arxiv.org/abs/2611.13680), [kiểm toán](https://arxiv.org/abs/2611.16064) |
| OV8 | Agent nhiều lượt | [State-OPD](https://arxiv.org/abs/2610.13238), [HINT](https://arxiv.org/abs/2606.11559), [Composer 2.5](https://cursor.com/blog/composer-2-5), [so sánh mười phương pháp](https://arxiv.org/abs/2610.19789) |
| OV9 | Ghép với phần thưởng thật | [OPDVR](https://arxiv.org/abs/2608.24696), [Residual Advantage](https://arxiv.org/abs/2610.11519), [SD-OPD](https://arxiv.org/abs/2611.07722) |
| OV10 | Khi OPD hỏng, và chi phí | [Demystifying OPD](https://arxiv.org/abs/2607.13399), [EOS lệch](https://arxiv.org/abs/2609.20511), [Revisiting OPD](https://arxiv.org/abs/2603.25562), [FLOPs](https://arxiv.org/abs/2611.08453), [pass@1024](https://arxiv.org/abs/2608.11829) |
| OV11 | Năm hệ thống thật, chọn cách làm theo triệu chứng | [MiMo-V2.6](https://arxiv.org/abs/2610.11959) và các bài 7, 9, 10 |

Danh sách phương pháp và ý chia sáu núm lấy từ một bản tổng hợp dạng ảnh trên Xiaohongshu. Nội dung bài lấy từ bản chữ của các bài báo (trang HTML của arXiv, riêng hai bài đọc từ PDF). Khi ảnh và bài báo khác nhau thì theo bài báo. Những chỗ đáng nhớ:

- Residual Advantage dùng hiệu xác suất, không dùng log-tỉ số. SD-OPD không dùng phần thưởng.
- Chi phí mỗi token là 10N của student cho GRPO, cộng 2N của teacher cho OPD. Teacher 32B dạy student 4B thì gấp 2,6 lần.
- Mode A là câu dài mãi, Mode B là câu bị cắt sớm.
- Mức hơn 8,28 điểm của Prep-OPD gộp hai thay đổi; riêng phần luyện teacher được 1,90 điểm.
- Các số sau có trong ảnh mà không tìm thấy trong bản chữ đã đọc, nên không đưa vào bài: 5,3% và 16,9% (Rethinking OPD), 62,1% xuống 46,0%, 29,2% lên 43,8% (Prep-OPD), 10–81% (Agentic-OPD), 99,4% / 38% / 5,4% (câu dài mất kiểm soát).

Phần lớn các bài báo này là bản in trước, mới vài tháng, chưa được nhiều nhóm lặp lại. Mỗi bài trong chương có nói điều đó.

## Tám mảng mới · 25/12/2026

24 bài cho những chủ đề khóa học chưa có bài riêng. Mỗi bài có ví dụ tính tay, một lab Python chạy được, ít nhất một hoạt cảnh mới và một sân chơi mới, 6 câu quiz có lời giải cho từng đáp án sai, bảng ký hiệu, bài code tự điền, 3 câu Learning Studio và nguồn.

| Mảng | Bài | Đứng ở đâu |
|---|---|---|
| Tối ưu sau AdamW | OP4 | sau OP3 |
| Ảnh vào Transformer | VL1 (ViT, CLIP), VL2 (lớp nối vào LLM) | sau TF3 |
| Nén mô hình | QZ1 (lượng tử hóa), QZ2 (GPTQ, AWQ, QAT), QZ3 (tỉa, hạ rank, chưng cất) | sau S5 |
| Gộp trọng số | MG1 (task vector), MG2 (TIES, DARE, SLERP), MG3 (gộp hay chưng cất nhiều thầy) | sau MI3 |
| Suy luận lúc chạy | RS1 (chain-of-thought), RS2 (lời giải có trung thực không), RS3 (tìm kiếm có bộ chấm), RS4 (chưng cất suy luận) | sau N6 |
| Gọi công cụ | TC1 (định dạng và sinh có ràng buộc), TC2 (dữ liệu và cách chấm) | sau A6 |
| Diễn giải mô hình | IN1 (probe), IN2 (sparse autoencoder), IN3 (steering, activation patching), IN4 (so mô hình trước và sau) | sau SI7 |
| An toàn sau huấn luyện | SA1 (red teaming), SA2 (từ chối đúng chỗ), SA3 (nịnh, lừa, giả vờ), SA4 (unlearning), SA5 (fine-tune xong có còn an toàn) | sau IN4 |

Các bài về an toàn mô tả lớp tấn công ở mức ý tưởng và cách đo. Chúng không chứa câu lệnh jailbreak dùng được, và lab dùng xác suất trừu tượng.

### Nguồn và mức kiểm chứng

- Mọi nguồn trong danh sách của 24 bài đã được mở, và tiêu đề, tác giả, mã arXiv khớp. Phần lớn bài báo chỉ được đọc ở mức tóm tắt.
- Con số lấy từ bảng của bài báo được đọc qua công cụ tóm lược trang, rồi đọc lại lần hai để đối chiếu. Chưa ai nhìn thẳng PDF. Bài ghi rõ phiên bản khi số khác nhau giữa các bản (ví dụ WMDP v7).
- Số trong ví dụ, hoạt cảnh và sân chơi là dữ liệu đồ chơi tự đặt, và lab in ra đúng các số ấy.
- Vài câu là suy luận của người viết chứ không phải kết quả đo. Trong bài chúng được ghi là "một cách hiểu" hoặc viết thành câu hỏi mở.
- Vài hộp "Nối rộng ra" dùng kiến thức chung không kèm nguồn: Floyd–Steinberg (QZ2), compressed sensing (IN2), máy CT và Kaczmarz (MG3), gene dự phòng (IN3).

### Thêm bài mới từ nay

Mỗi nhóm bài là một pack có tên riêng, để nhiều người viết song song mà không sửa chung file:

| File | Nội dung |
|---|---|
| `curriculum_data/enrichment_v5/<pack>.md`, `<pack>.json` | Phần giảng và thông tin kèm theo |
| `curriculum_data/enrichment_v5/animations_<pack>.txt` | Bài nào dùng hoạt cảnh nào |
| `source_and_tests/anim_scenes_v5/<pack>.js` | Hoạt cảnh mới, viết `SCENE.ten = {…}` với bộ vẽ trong `K` |
| `source_and_tests/anim_play_v5/<pack>.js`, `playgrounds_v5/<pack>.js` | Phần đoán trước và sân chơi |
| `curriculum_data/journey_v5/playgrounds/<pack>.txt`, `bridges/<pack>.json` | Chỗ đặt sân chơi và lời nối |

```bash
.venv/bin/python source_and_tests/new_lesson_tool.py <pack>
```

Lệnh này kiểm một pack trước khi ghép: đủ trường, 6 câu quiz, lab chạy được, hoạt cảnh và sân chơi có thật. Sau đó thêm tên pack vào `LESSON_PACKS` trong `enrichment_v5.py`, thêm mã bài vào `journey_v5/order.txt`, chạy `voice_tool.py base`, rồi viết file giọng văn như ở [VOICE_V5.md](VOICE_V5.md).


## MoE, diffusion, flow matching và ghi chép thực chiến

30 bài thêm ngày 23/12/2026, cùng khuôn với các bài khác: ví dụ tính tay, worksheet Python, một hoạt cảnh riêng, khối thử tham số, 6 câu quiz, 3 câu Learning Studio và nguồn.

- **Mixture of Experts · MX1–MX5** (sau B5): nguồn gốc 1991 và EM, gradient của router, cân bằng tải, chi phí phép tính/bộ nhớ/đường truyền, router replay trong RL.
- **Diffusion & Flow Matching · DF1–DF9** (trước D1): vận chuyển xác suất, DDPM, score và Tweedie, ODE và SDE, flow matching, solver và reflow, guidance, chưng cất, RL cho mô hình ảnh.
- **RL thực chiến · FN1–FN5** (sau U19): phần thưởng nhị phân trong nhóm, đọc đường cong reward, off-policy policy gradient, score centering, đọc con số “trọng số đã đổi”.
- **Agentic RL · AG9–AG13**: đọc trajectory, chỉnh độ khó, sản xuất môi trường, hệ thống bất đồng bộ, Lean.
- **Distillation · KD8–KD10**: Pedagogical RL, dạy tiếng Lào mà giữ tiếng Thái, MOPD trên một GPU.
- **IT10–IT11** và **SD9**: nén và thông minh, hình học thông tin, tự sửa so với bỏ phiếu. Cuối SD9 có bản đồ nối khóa này với CS285, CS8803 và hai cuốn sách của Raschka.

### Nguồn được đề nghị và cách dùng

| Nguồn | Dùng ở | Ghi chú |
|---|---|---|
| [Pedagogical RL](https://oasys-lab.org/papers/pedagogical-rl.pdf) | KD8 | Đọc bản PDF |
| [Shani Singh · LLM post training and RL](https://x.com/iykshani/status/2132494929977065958) | FN1, FN2, FN5, MX5 | Thí nghiệm cá nhân trên model nhỏ |
| [Yug · OPD, OPSD, SDPO, MOPD](https://x.com/syuggupta/status/2131629657304748336) và [notebook Liquid AI](https://colab.research.google.com/github/Liquid4All/cookbook/blob/main/finetuning/notebooks/lfm3_mopd_with_trl.ipynb) | KD10 | Đọc mã, chưa chạy notebook |
| [Together AI](https://x.com/togethercompute/status/2126025460416921661) | KD9 | Bài của nhà cung cấp |
| [CS285](https://rail.eecs.berkeley.edu/deeprlcourse/) và [CS8803](https://cocoxu.github.io/CS8803-LLM-spring2026/) | SD9 | Dùng đề cương để lập bản đồ |
| [SemiAnalysis](https://newsletter.semianalysis.com/p/rl-environments-and-rl-for-science) | AG11 | Bài trả phí, chỉ đọc phần mở |
| [RL trajectory audit](https://kokolerk.github.io/blog/rl-trajectory-audit/en/) | AG9 | |
| [Score centering trên một GPU](https://huggingface.co/buckets/burtenshaw/score-centering-one-gpu) | FN4 | Một seed |
| [reasoning-from-scratch](https://github.com/rasbt/reasoning-from-scratch/tree/main) | SD9 | |
| [RL và Lean](https://akifumi-wachi-4.github.io/website/rl4fm_lean.html?v=2) | AG13 | |
| [ScaleRL](https://arxiv.org/abs/2510.13786) | FN2 | U6 đã dạy phần thuật toán |
| [Laminar](https://github.com/verl-project/laminar), [EuroSys 2026](https://dl.acm.org/doi/10.1145/3767295.3803580) | AG12 | README và thông tin thư mục, chưa đọc toàn văn |
| [Compression and Intelligence](https://www.greene.sh/compression-and-intelligence/) | IT10 | |
| [Yash Gupta · độ khó của đề RL](https://x.com/ygupta1618/status/2123997761251270784) | AG10 | |
| [Frank Nielsen · video](https://www.youtube.com/watch?v=w6r_jsEBlgU) | IT11 | Chưa xem video; bài dựa trên [bài tổng quan cùng tác giả](https://arxiv.org/abs/1808.08271) |
| [Nan Jiang · off-policy PG](https://nanjiang.cs.illinois.edu/2026/11/17/off-pg.html) | FN3 | |

Hai liên kết không thành bài học. Bản PDF *Build a Large Language Model* trên dl.tehrandata.org có vẻ là bản đăng lại không phép nên không được tải; khóa dẫn tới [kho mã chính thức](https://github.com/rasbt/LLMs-from-scratch). Bài đăng của 0x0SojalSec chỉ là một lời bình ngắn, không đủ nội dung để dạy.

MoE, diffusion và flow matching dựa trên paper gốc, [giáo trình MIT 6.S184](https://diffusion.csail.mit.edu/2026/) và [The Principles of Diffusion Models](https://arxiv.org/abs/2510.21890). Tên và mã arXiv đã được đối chiếu với trang gốc. Phần lớn paper chỉ được đọc phần tóm tắt và các bảng, công thức được dùng trong bài.

## Ba chương mới · 23/12/2026

27 bài, mỗi bài có ví dụ tính tay, một worksheet Python chạy được, ít nhất một hoạt cảnh riêng, một khối thử tham số, 6 câu quiz, 3 câu Learning Studio và nguồn.

- **Agentic RL · AG1–AG8** (sau A6): POMDP và sáu thành phần, dựng môi trường SQL thật, mặt nạ loss nhiều lượt, khởi động nguội, GiGPO/ArCHer/critic theo lượt, nén ngữ cảnh, rollout bất đồng bộ, gian lận phần thưởng.
- **RSI · SI1–SI7** (sau AG8): định nghĩa và lịch sử, tự huấn luyện có bộ lọc, model collapse, tự ra đề, agent sửa mã của mình, động lực dài hạn, cách kiểm tra một tuyên bố RSI.
- **RL mở rộng · R18–R29** (sau R17): khám phá sâu, HER, họ DQN, RL phân phối, V-trace/Retrace, option, nhiều tác tử, inverse RL, lạc quan và regret, bản đồ thuật toán LLM, MaxRL, thực hành trên laptop kèm lộ trình đọc sách.

### Nguồn

Bốn nguồn được đề nghị: [NeatRL](https://www.neatrl.com/agentic-rl), [Weers · RL for LLMs](https://aweers.de/blog/2026/rl-for-llms/), [RL on Apple Silicon](https://bsbarkur.github.io/explainers/rl-on-apple-silicon/) và kệ [Reinforcement Learning for Dummies](https://papercase.dev/c/rl-for-dummies) trên papercase. Sáu tài liệu trên kệ đó (Hugging Face Deep RL, David Silver, Spinning Up, CleanRL, NeatRL, CS285) đều được dẫn trong chương RL mở rộng. Phần còn lại là paper gốc và sách mở: Sutton & Barto, Szepesvári, RL Theory (Agarwal và cộng sự), Bandit Algorithms, Distributional RL, MARL, Murphy, RLHF Book, Algorithms for Decision Making. Mỗi bài liệt kê nguồn riêng ở cuối trang.

Con số lấy từ paper về agentic RL và RSI đã được so với trang gốc khi viết. Các kết quả RL kinh điển chưa được đọc lại toàn văn. Một số paper mới (2026) chưa qua bình duyệt.

## Đợt 22/12/2026

- **14 bài mới** cho những chương còn mỏng: MC2, ST2, LM3, LM4, PE3, PO1, PO2, KD7, CS3, NE3, DS3, SY3, D6 và C2. Mỗi bài có ví dụ tính tay, một worksheet Python chạy được, 6 câu quiz, 3 câu Learning Studio và nguồn.
- **47 bài cũ được đào sâu** bằng một mục mới với số liệu cụ thể và một câu quiz.
- **Hoạt cảnh** trên mọi trang nội dung, hiện là 148 cảnh đặt vào 456 chỗ. Mỗi hoạt cảnh có câu hỏi đoán trước, chạy/dừng, lùi/tiến, kéo tới từng bước và ba mức tốc độ. Phần lớn có lựa chọn để so các trường hợp.
- **Quét tham số** trong mọi khối “Thử để hiểu” có thanh kéo: chọn một tham số, xem cả đường cong, rồi đưa giá trị vừa chọn về phần thí nghiệm.

Hoạt cảnh không tự chạy. Từ bản mới, người học chọn một dự đoán rồi hình mới chạy, và có thể tua hay đổi tham số ngay trên hình; phần này viết ở [JOURNEY_V5.md](JOURNEY_V5.md). Nếu hệ điều hành đặt giảm chuyển động, các bước hiện ngay mà không có chuyển động.

## Số đếm

378 mục điều hướng, 376 trang nội dung, 374 bài có quiz với 2.032 câu hỏi, 430 ví dụ Python nhúng, 159 bài code tự điền, 28 GPU scripts, 263 hoạt cảnh đặt vào 574 chỗ, 276 sân chơi đặt vào 400 chỗ, 390 khối thử tham số. Bản máy đọc nằm ở `curriculum_data/enrichment_v5/inventory.json`.

## Sửa ở đâu

| Muốn sửa | File |
|---|---|
| Nội dung và metadata bài mới | `curriculum_data/enrichment_v5/`: `lessons`, `agentic_rl`, `self_improvement`, `rl_extended`, `moe`, `diffusion_flow`, `field_notes`, mỗi tên một cặp `.md` và `.json` |
| Mục đào sâu và câu quiz đi kèm | `expansions.md`, `expansion_quiz.json` trong cùng thư mục |
| Bài nào dùng hoạt cảnh nào | `curriculum_data/enrichment_v5/animations.txt`; cảnh riêng của từng bài ở `curriculum_data/journey_v5/scenes/*.txt` |
| Hình của hoạt cảnh, quét tham số | `source_and_tests/animation_scenes_v5.js`, `.css` |
| Bộ phát, dự đoán, thử thách | `source_and_tests/stage_v5.js`, `anim_play_v5/` |
| Cách ghép vào trang | `source_and_tests/enrichment_v5.py` (chạy trước `voice_v5.py` và `journey_v5.py`) |

Thêm hoạt cảnh: viết `S.ten_canh = {t, q, a, ctl, make}` rồi gán ít nhất một bài trong `animations.txt`. `make(v)` trả `caps` (một chú thích cho mỗi bước) và `draw(s, k)`, trong đó `s(i)` là tiến độ 0–1 của bước `i`. Test sẽ báo nếu có giá trị không hữu hạn, chữ tràn khung hoặc bài thiếu hoạt cảnh.

## Đã kiểm tra

- Toàn bộ pytest, gồm KaTeX thật qua `--live-assets`; render 341 trang ở desktop 1366px và mobile 390px.
- Vẽ mọi hoạt cảnh với mọi lựa chọn ở mọi bước; quét mọi tham số số học của 66 mô hình.
- 71 worksheet và `labs/enrichment_v5/expansion_checks.py` khẳng định các số trong bài.

## Giới hạn

- Số liệu trong hoạt cảnh và ví dụ là dữ liệu nhỏ tự đặt để giải thích cơ chế, không phải kết quả đo trên mô hình thật.
- Chưa huấn luyện mô hình, chưa chạy GPU scripts, chưa thử với người học.
- Các paper được dẫn trong đợt 22/12 chưa được đọc lại toàn văn. Hãy đối chiếu nguồn trước khi trích dẫn trong nghiên cứu.

## Hai lỗi có sẵn đã sửa

- Hai công thức hỏng do mất dấu `\` ở MC1 và ST1.
- Ba lượt test dùng số câu quiz cũ (3 và 7). Test nay so với số câu đã đăng ký của bài.
