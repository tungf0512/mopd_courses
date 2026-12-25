# Build và kiểm tra v5 trên máy local

Môi trường đã dùng: macOS 26.4 arm64, Python 3.13.2, Node.js 26.14.0.
Các lệnh dưới đây chạy từ thư mục gốc repo. Node.js cần có trên `PATH` để kiểm tra JavaScript.

## Cài môi trường

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python -m pip check
```

Dependencies trực tiếp được ghim phiên bản trong `requirements-dev.txt`: pytest,
Playwright, NumPy và PyTorch. Chromium do Playwright quản lý; không cần chỉ định
`/usr/bin/chromium` hoặc thay đổi Chrome đang dùng hằng ngày. Xem thêm
[hướng dẫn Playwright](https://playwright.dev/python/docs/intro).
PyTorch được dùng cho toy MOPD; lab này có thể chạy bằng CPU trên máy Mac.

## Build

```bash
# Build hoàn chỉnh vào bản latest; tự áp dụng các bản sửa cuối của v5.
python source_and_tests/build_learning_science_v5.py

# Build vào thư mục riêng để so sánh trước khi cập nhật latest.
python source_and_tests/build_learning_science_v5.py --output build/mopd-v5.html
```

Đường dẫn mặc định được xác định từ vị trí script, không phụ thuộc thư mục hiện hành:

- Nguồn: `versions/v4/mopd-course-research-edition-v4-learning-studio.html`.
- Review nội dung: `curriculum_data/content_review/`, áp bởi `review_content_v5.py` sau patch và đăng ký R5–R14.
- Kết quả: bản một tệp `latest/mopd-course-v5-mot-tep.html`, và trang công khai `latest/mopd-course-research-edition-v5-learning-science.html` cùng `latest/v5/`, `latest/sw.js`. [Cách tách](SPLIT_V5.md). Với `--output`, builder chỉ ghi bản một tệp.
- Có thể chọn nguồn khác bằng `--source`; không cho ghi output đè lên source.
- `patch_learning_science_v5.py` cung cấp hàm `patch_html` cho builder. Nếu cần
  chạy riêng: `python source_and_tests/patch_learning_science_v5.py --input build/mopd-v5.html`.
  Patch có thể chạy lại mà không nhân đôi nội dung.
- `practical_curriculum_v5.py` áp bốn bài mới, phần thực hành và source pins từ `curriculum_data/implementation_v5/`, trước khi bộ đếm đăng ký bài. Nội dung lab được nhúng lúc build, không execute lúc build.

Build hiện tái tạo HTML v5 đang lưu trong repo khớp từng byte. Quy trình vẫn dựa
trên các điểm chèn trong HTML v4; khi đổi cấu trúc nguồn cần kiểm tra lại những điểm này.

## Chạy kiểm tra

```bash
# Toàn bộ suite; tự khởi động và dừng HTTP server trên 127.0.0.1 với cổng trống.
python -m pytest -q --junitxml=test-results/v5/results.xml

# Nhanh hơn: không ghi trace, bài sai vẫn để lại ảnh chụp.
python -m pytest -q --no-traces

# Smoke test nhanh với CDN thật, có xác nhận KaTeX render công thức.
python -m pytest -q source_and_tests/test_learning_science_v5_quick.py --live-assets

# Kiểm tra một HTML vừa build bằng cùng bộ browser tests.
python -m pytest -q --course-html build/mopd-v5.html
```

Mặc định các bộ kiểm thử mở bản một tệp. Truyền `--course-html latest/mopd-course-research-edition-v5-learning-science.html` để chạy trên trang công khai.

Có thể gọi pytest bằng đường dẫn tuyệt đối tới `source_and_tests/` từ thư mục khác.
Các giá trị `--course-html`, `--artifacts-dir`, `--source`, `--output` do người dùng
truyền vào được tính theo thư mục hiện hành; các giá trị mặc định tính theo repo.

Suite bao gồm:

- Build từ ngoài thư mục repo, so sánh byte với bản latest, patch lặp lại,
  bảo vệ file nguồn và kiểm tra cú pháp JavaScript của HTML lưu sẵn/vừa build.
- Render toàn bộ 341 trang nội dung ở desktop 1366px và mobile 390px;
  đối chiếu CSV, kiểm tra ID duy nhất, các khối học tập, visualization và tràn ngang.
- Điều hướng các bài LS, GRPO, MOPD, MR14, MR15; RLCR có ID `mr15`.
- Guided/Mixed/Independent, baseline/confidence, Pause & Predict, ghi chú,
  tự xác nhận, xuất JSON, quiz và lịch ôn 1–3–7–14–30 ngày.
- Lưu trữ thật qua reload và qua đóng/mở lại Chromium với cùng profile thử nghiệm.
- Kiểm tra 339 bài có đủ phần giải thích và nguồn; ledger phủ 341 trang; chạy 395 ví dụ Python nhúng, kiểm tra cú pháp 28 GPU scripts, và kiểm tra số học hồi quy.
- Với `--live-assets`, kiểm tra mọi công thức trong 341 trang không sinh lỗi KaTeX.
- So từng bài giữa trang công khai và bản một tệp, tải lỗi, học khi mất mạng (`test_split_v5.py`).
- Bài code, phần đào sâu, mục lục, lời giải thích cho đáp án sai và dự án (`test_run_v5.py`).
- Chạy tất cả script Python độc lập trong `labs/`, gồm toy MOPD và RLCR.

Mặc định browser tests chặn tài nguyên bên ngoài để không phụ thuộc CDN. Test
KaTeX được skip có chủ đích trong chế độ này; `--live-assets` bật kết nối thật.
Các profile và dữ liệu thử nghiệm được tách khỏi trình duyệt cá nhân.

Ảnh kiểm tra nằm trong `test-results/v5/`; khi test lỗi, suite lưu thêm ảnh
và Playwright trace. Có thể xem trace bằng:

```bash
python -m playwright show-trace test-results/v5/ten-test.zip
```

## Phạm vi

Suite kiểm tra website tĩnh và toy labs trên máy local. Không khởi động hoặc giả
lập backend đăng nhập/đồng bộ; API server không nằm trong repo. Các GPU Lab
nhúng trong bài được kiểm tra cú pháp và khả năng hiển thị, không chạy huấn luyện B300/8 GPU
hay tái lập benchmark của các papers.

Môi trường `.venv/`, thư mục `build/`, cache pytest và `test-results/` được gitignore.

## Bộ đếm tiến độ đã được sửa

Bộ đếm hiện có 339 bài có quiz, gồm HS/LS, O1–O9, MT1–MT6, R5–R17, VR1–VR6, HF1–HF7, KD1–KD6, PG1–PG5, DP1–DP5, IP1–IP2, SP1–SP2, KT1–KT2, RM1–RM6, TF1–TF3, SF1–SF4, TK1–TK3, EM1–EM3, LA1–LA3, PB1–PB3, CA1–CA3, OP1–OP3, BP1–BP3, NM1–NM3, AT1–AT3, PE1–PE2, KV1–KV3, SD1–SD8, IT1–IT9, MC1, ST1, LM1–LM2, GR1–GR3, OD1–OD3, KL1–KL3, TM1–TM3, MI1–MI3, CS1–CS2, NE1–NE2, DS1–DS2, KC1–KC3, SY1–SY2, RF1–RF2 và 71 bài liệt kê trong [ENRICHMENT_V5.md](ENRICHMENT_V5.md). Cả tử số và mẫu số dùng
cùng inventory được tính sau khi chèn chương. Welcome, roadmap, resources và
glossary không tăng tỷ lệ hoàn thành. Test hồi quy kiểm tra dữ liệu cũ, quiz HS/LS,
reload và giới hạn 100% trên desktop/mobile.

Xem [bản đồ bổ sung RL và nguồn gốc](RL_FUNDAMENTALS_AUDIT.md). Nội dung R5–R14 ở
`source_and_tests/rl_fundamentals_content.py`; các ví dụ NumPy ở
`labs/rl_fundamentals/` được nhúng vào HTML lúc build. Suite được cấu hình chạy các lab Python độc lập hiện có.

Xem [báo cáo rà soát toàn khóa](COURSE_CONTENT_REVIEW.md) và bảng kiểm kê trước/sau trong `curriculum_data/MOPD_v5_Content_Review.csv`.

## Snapshot nền tảng Information Theory/Entropy/CE/KL

Snapshot trước đợt rà soát Chương 1 có 226 trang nội dung, 224 bài có quiz, 252 ví dụ Python nhúng, 28 GPU scripts và 126 standalone labs. Expectations đã được đồng bộ; theo yêu cầu người dùng, **chưa chạy lại bộ test/lab cho snapshot này**. Xem [báo cáo triển khai](INFORMATION_THEORY_FUNDAMENTALS_AUDIT.md). Bản test PASS cũ không áp dụng tự động cho source mới.

Nguồn VR1–VR6 ở `curriculum_data/rlvr_v5/{lessons,advanced_lessons}.md`, mapping video ở `nathan_lambert_videos.json`, lab ở `labs/rlvr_v5/`. Stage `source_and_tests/rlvr_curriculum_v5.py` chạy sau practical curriculum và trước khi tính `LEARNING_IDS`; build chỉ nhúng code, không thực thi lab. Hướng dẫn video và giới hạn xác minh ở [video guide](NATHAN_LAMBERT_VIDEO_GUIDE.md).

Nguồn HF1–HF7 ở `curriculum_data/rlhf_v5/{data_reward_objective,policy_selection,feedback_evaluation}.md`, lab ở `labs/rlhf_v5/`. Stage `source_and_tests/rlhf_curriculum_v5.py` chạy sau RLVR/video và trước inventory tiến độ. File `related_corrections.json` có guards theo giá trị cũ khi áp vào catalogue để xuất metadata hoặc đăng ký bài trong browser; guard báo stale correction thay vì ghi đè âm thầm. Build chỉ nhúng payload, không thực thi inline JavaScript hoặc lab.

Nguồn KD1–KD6 ở `curriculum_data/distillation_v5/{distributions_estimators,mixtures_contracts_capacity}.md`, lab ở `labs/distillation_v5/`. Stage `source_and_tests/distillation_curriculum_v5.py` chạy sau RLHF foundations và trước khi tính `LEARNING_IDS`; corrections cũng có guards theo giá trị cũ. Thông tin nguồn, khoảng trống được bổ sung và giới hạn xác minh ở [báo cáo distillation](DISTILLATION_FUNDAMENTALS_AUDIT.md).

Nguồn PG1–PG5 ở `curriculum_data/ppo_grpo_v5/{surrogates_clipping,groups_kl,weighting_contracts}.md`, lab ở `labs/ppo_grpo_v5/`. Stage `source_and_tests/ppo_grpo_curriculum_v5.py` chạy sau distillation foundations, trước `LEARNING_IDS`, và có guards cho các corrections. Build chỉ nhúng code; chưa chạy lab, browser JavaScript, DDP hoặc training trong đợt này. [Báo cáo PPO/GRPO](PPO_GRPO_FUNDAMENTALS_AUDIT.md).

Nguồn DP1–DP5 ở `curriculum_data/dpo_v5/{objective_gradients,contracts_coverage,noise_evaluation}.md`, lab ở `labs/dpo_v5/`. Stage `source_and_tests/dpo_curriculum_v5.py` chạy sau PPO/GRPO foundations, trước `LEARNING_IDS`; lesson corrections và widget text có guards. `source_pins.json` ghim TRL source đã đọc, không là dependency lock hoặc chứng nhận GPU/runtime compatibility. [Báo cáo DPO](DPO_FUNDAMENTALS_AUDIT.md).

Nguồn IP1–IP2, SP1–SP2, KT1–KT2 ở `curriculum_data/preference_methods_v5/{ipo,simpo,kto}.md`, lab ở `labs/preference_methods_v5/`. Stage `source_and_tests/preference_methods_v5.py` chạy sau DPO, trước `LEARNING_IDS`, đăng ký ba nhóm mới và các old-value guards. Source pins chỉ ghi passages được đọc; không chạy upstream/lab/JavaScript khi build. [Báo cáo IPO/SimPO/KTO](IPO_SIMPO_KTO_FUNDAMENTALS_AUDIT.md).

Nguồn RM1–RM6 ở `curriculum_data/reward_modeling_v5/{scorer_observations,uncertainty_optimization,objectives_process}.md`, lab ở `labs/reward_modeling_v5/`. Stage `source_and_tests/reward_modeling_v5.py` chạy sau IPO/SimPO/KTO, trước `LEARNING_IDS`; source pins ghi passages RewardTrainer được đọc, không xác minh mọi model class. Build chỉ nhúng code. [Báo cáo Reward Modeling](REWARD_MODELING_FUNDAMENTALS_AUDIT.md).

Nguồn TF1–TF3/SF1–SF4 ở `curriculum_data/sft_transformer_v5/{transformer,sft_objective_data,sft_packing_adapters}.md`, lab ở `labs/sft_transformer_v5/`. Stage `source_and_tests/sft_transformer_v5.py` chạy sau Reward Modeling, trước `LEARNING_IDS`; chèn TF sau F7 và SF sau B4 với guards. FW3 GPU snippet pin TRL/model metadata và khai báo text-only template; chưa xác minh rendering/dependencies/GPU runtime. [Báo cáo SFT/Transformer](SFT_TRANSFORMER_FUNDAMENTALS_AUDIT.md).

Nguồn TK1–TK3/EM1–EM3 ở `curriculum_data/token_embedding_v5/{tokenization,embeddings}.md`, lab ở `labs/token_embedding_v5/`. Stage `source_and_tests/token_embedding_v5.py` chạy sau SFT/Transformer, trước `LEARNING_IDS`; chèn hai nhóm ngay sau B2 và áp corrections có old-value guards. Build đọc lab source thành text, không thực thi tokenizer hoặc embeddings. [Audit và source pins](TOKENIZATION_EMBEDDING_FUNDAMENTALS_AUDIT.md).

Nguồn LA1–LA3/PB1–PB3/CA1–CA3 ở `curriculum_data/math_foundations_v5/{linear_algebra,probability,calculus}.md`, lab ở `labs/math_foundations_v5/`. Stage `source_and_tests/math_foundations_v5.py` chạy sau Tokenization/Embedding và trước `LEARNING_IDS`; chèn LA sau B1, PB sau F1, CA sau B7. Corrections có old-value guards; source snapshots là tài liệu PDF được đọc, không là code upstream đã chạy. [Audit và giới hạn](MATH_FOUNDATIONS_AUDIT.md).

Nguồn OP1–OP3/BP1–BP3/NM1–NM3 ở `curriculum_data/optimization_backprop_norm_v5/{optimization,backpropagation,normalization}.md`, lab ở `labs/optimization_backprop_norm_v5/`. Stage `source_and_tests/optimization_backprop_norm_v5.py` chạy sau math foundations và trước `LEARNING_IDS`; chèn OP sau F4, BP/NM sau F5. Corrections có old-value guards; API contracts là versioned documentation được đọc, không phải kết quả chạy upstream. [Audit và giới hạn](OPTIMIZATION_BACKPROP_NORMALIZATION_AUDIT.md).

Nguồn AT1–AT3/PE1–PE2/KV1–KV3 ở `curriculum_data/attention_position_cache_v5/{attention,positions,cache}.md`, lab ở `labs/attention_position_cache_v5/`. Stage `source_and_tests/attention_position_cache_v5.py` chạy sau OP/BP/NM và trước `LEARNING_IDS`; chèn AT sau F6, PE sau F7, KV sau S2. Corrections có old-value guards; docs đọc theo version/date trong source review, không là xác nhận backend thực thi. [Audit và giới hạn](ATTENTION_POSITION_CACHE_FUNDAMENTALS_AUDIT.md).

Nguồn SD1–SD8 ở `curriculum_data/sampling_decoding_v5/{probability,algorithms,decision_systems}.md`, lab ở `labs/sampling_decoding_v5/`. Stage `source_and_tests/sampling_decoding_v5.py` chạy sau AT/PE/KV và trước `LEARNING_IDS`, chèn tám bài sau F8. Corrections có old-value guards; Transformers source pin trong `api_contracts.json` chỉ được đọc như text, không import upstream. Build nhúng code mà không chạy sampler hoặc simulation. [Audit và giới hạn](SAMPLING_DECODING_FUNDAMENTALS_AUDIT.md).

Nguồn IT1–IT9 ở `curriculum_data/information_theory_v5/{foundations,divergences,measurement}.md`, lab ở `labs/information_theory_v5/`. Stage `source_and_tests/information_theory_v5.py` chạy sau SD và trước `LEARNING_IDS`, chèn chín bài sau F2. Corrections có old-value guards; API contracts là PyTorch2.15 docs được đọc, không import/call upstream. Build nhúng lab source và corrected code strings mà không thực thi. [Audit và giới hạn](INFORMATION_THEORY_FUNDAMENTALS_AUDIT.md).

## Paper study KD6

Stage `kl_free_opd_v5.py` chạy sau Information Theory và trước progress registration; prose ở `curriculum_data/kl_free_opd_v5/lesson.md`, lab ở `labs/kl_free_opd_v5/`. [Phạm vi nguồn và kiểm tra](KL_FREE_OPD_PAPER_LESSON.md). Chưa chạy bộ test cho snapshot mới.

## Rà soát Chương 1

Stage `chapter_one_v5.py` đăng ký MC1, ST1 và LM1–LM2 trước bộ đếm tiến độ. Nội dung ở `curriculum_data/chapter_one_v5/` và lab ở `labs/chapter_one_v5/`. [Báo cáo và phạm vi kiểm tra](CHAPTER_ONE_FOUNDATIONS_AUDIT.md).

## Rà soát Chương 2 · GRPO

Stage `chapter_two_v5.py` đăng ký GR1–GR3 ngay sau bài GRPO và trước bộ đếm tiến độ. Tìm prose trong `curriculum_data/chapter_two_v5/` và lab trong `labs/chapter_two_v5/`. [Báo cáo và phạm vi kiểm tra](CHAPTER_TWO_GRPO_AUDIT.md).

## Rà soát Chương 3 · OPD

Stage `chapter_three_v5.py` thêm OD1–OD3 sau bài OPD, trước progress registration. Prose, guarded corrections và metadata ở `curriculum_data/chapter_three_v5/`, lab ở `labs/chapter_three_v5/`. [Báo cáo](CHAPTER_THREE_OPD_AUDIT.md).

## Rà soát Chương 4 · KL

Stage `chapter_four_v5.py` thêm KL1–KL3 sau bài Forward/Reverse KL, trước progress registration. Prose, guarded field/widget corrections và metadata ở `curriculum_data/chapter_four_v5/`, lab ở `labs/chapter_four_v5/`. [Báo cáo và giới hạn kiểm tra](CHAPTER_FOUR_KL_AUDIT.md).

## Rà soát Chương 5 · Train–Inference Mismatch

Stage `chapter_five_v5.py` thêm TM1–TM3 sau bài IcePop, trước progress registration. Nội dung và guarded field/widget corrections ở `curriculum_data/chapter_five_v5/`, lab ở `labs/chapter_five_v5/`. [Báo cáo và giới hạn kiểm tra](CHAPTER_FIVE_MISMATCH_AUDIT.md).

## Rà soát Chương 6 · MOPD

Stage `chapter_six_v5.py` thêm MI1–MI3 sau bài MOPD, trước progress registration. Nội dung và guarded field/widget corrections ở `curriculum_data/chapter_six_v5/`, lab ở `labs/chapter_six_v5/`. [Báo cáo và giới hạn kiểm tra](CHAPTER_SIX_MOPD_AUDIT.md).

## Rà soát Chương 7 · MiMo/GLM Case Studies

Stage `chapter_seven_v5.py` thêm CS1–CS2 sau bài MiMo/GLM, trước progress registration. Nội dung, guarded field/figure corrections và metadata ở `curriculum_data/chapter_seven_v5/`, lab ở `labs/chapter_seven_v5/`. [Báo cáo và giới hạn kiểm tra](CHAPTER_SEVEN_CASE_STUDIES_AUDIT.md).

## Rà soát Chương 8 · Nemotron-Cascade 2

Stage `chapter_eight_v5.py` chạy sau Chương7, thêm NE1–NE2 sau bài Nemotron và trước progress registration. Nội dung, guarded field/figure corrections và metadata ở `curriculum_data/chapter_eight_v5/`, lab ở `labs/chapter_eight_v5/`. Build chỉ nhúng lab source; không chạy training hoặc benchmarks. [Báo cáo và giới hạn kiểm tra](CHAPTER_EIGHT_NEMOTRON_AUDIT.md).

## Rà soát Chương 9 · DeepSeek-V4

Stage `chapter_nine_v5.py` chạy sau Chương8, thêm DS1–DS2 sau bài DeepSeek và trước progress registration. Prose, guarded field/figure corrections và metadata ở `curriculum_data/chapter_nine_v5/`; ba lab ở `labs/chapter_nine_v5/`. Main code thay tại chỗ bằng finite selection calculation; build chỉ nhúng source, không chạy examples hoặc distributed recovery. [Báo cáo và giới hạn kiểm tra](CHAPTER_NINE_DEEPSEEK_AUDIT.md).

## Rà soát Chương 10 · Kimi K3

Stage `chapter_ten_v5.py` chạy sau Chương9, thêm KC1–KC3 sau bài Kimi và trước progress registration. Prose, guarded field/figure corrections và metadata ở `curriculum_data/chapter_ten_v5/`; bốn lab ở `labs/chapter_ten_v5/`. Main code thay tại chỗ bằng normalized-law analytic fixture; build chỉ nhúng source, không thực thi simulation/training. [Báo cáo và giới hạn kiểm tra](CHAPTER_TEN_KIMI_AUDIT.md).

## Rà soát Chương 11 · Synthesis và evidence

Stage `chapter_eleven_v5.py` chạy sau Chương10, thêm SY1–SY2 sau bài tổng kết và trước progress registration. Prose, guarded field corrections và metadata ở `curriculum_data/chapter_eleven_v5/`; ba lab ở `labs/chapter_eleven_v5/`. Main code thay tại chỗ bằng stable finite reward–KL gap calculation; build chỉ nhúng source, không chạy statistical/model experiments. [Báo cáo và giới hạn kiểm tra](CHAPTER_ELEVEN_SYNTHESIS_AUDIT.md).

## Rà soát MR1–MR15 · Research foundations

Stage `mr_research_v5.py` chạy sau Chương 11, làm sâu MR1–MR15 và thêm RF1–RF2 ngay sau MR15, trước progress registration. Prose, quiz, studio metadata và guarded corrections ở `curriculum_data/mr_research_v5/`; 5 lab ở `labs/mr_research_v5/`. Build chỉ nhúng source. Snapshot MR có 258 trang nội dung, 256 bài có quiz, 289 ví dụ Python nhúng và 166 lab độc lập. Đợt rà này chỉ build/kiểm tĩnh, không chạy các suite/labs/browser nêu trong hướng dẫn chung phía trên. [Báo cáo](MR_RESEARCH_FOUNDATIONS_AUDIT.md).

## Rà soát HS/LS · Study foundations

Stage `study_foundations_v5.py` chạy sau MR research, trước progress registration; mở rộng HS/LS tại IDs hiện có. Prose/quiz/studio và guarded edits ở `curriculum_data/study_foundations_v5/`; hai lab standard library ở `labs/study_foundations_v5/`. Thay một embedded KL worksheet, thêm một calibration worksheet và đưa summary về cuối phần học. Counts giữ 260/258/256 cho navigation/content/quiz; có 290 ví dụ Python nhúng và 168 lab độc lập. Build không thực thi lab. Đợt rà này không chạy test/lab/browser. [Báo cáo](HS_LS_STUDY_FOUNDATIONS_AUDIT.md).

## Rà soát F1–F8 và Fundamental RL

Stage `f_rl_foundations_v5.py` chạy sau HS/LS, trước progress registration. Mở rộng F1–F8/R1–R14, thêm R15–R17 sau R14 và sửa roadmap. Prose/metadata/guarded fields ở `curriculum_data/f_rl_foundations_v5/`; 6 lab standard library ở `labs/f_rl_foundations_v5/`. Build chỉ nhúng source. Snapshot có 263 mục điều hướng, 261 trang nội dung, 259 bài có quiz, 296 embedded Python và 174 lab độc lập. Chỉ build/kiểm tĩnh trong đợt này; không chạy test/lab/browser. [Báo cáo](F_RL_FOUNDATIONS_AUDIT.md).

## Mid-training foundations

Stage `mid_training_v5.py` chạy sau F/RL và trước progress registration. Chèn MT1–MT6 sau F8, thêm cầu nối N5/F8/B4 và tám guarded field edits gồm roadmap. Sources/prose/metadata ở `curriculum_data/mid_training_v5/`; worksheets ở `labs/mid_training_v5/`. Build chỉ nhúng source, không chạy worksheets. Snapshot: 269 navigation, 267 content, 265 quiz-bearing lessons, 302 embedded Python, 28 GPU scripts và 180 standalone labs. Các inventory assertions được cập nhật theo counts mới; không chạy tests/labs/browser/model trong đợt này. [Phạm vi nội dung và kiểm tĩnh](MID_TRAINING_FOUNDATIONS.md).

## Framework maps

Stage `framework_map_v5.py` chạy cuối chuỗi authoring, sau Mid-training và trước progress registration. `curriculum_data/framework_map_v5/projects.json` quản lý 118 tools, `chapters.json` ánh xạ 69 entry points. Python sinh escaped HTML; một renderer case cho `frameworkmap` và CSS có prefix `fw-` hiển thị panels. Banners nằm trước learning-science widgets; reading slices loại chúng ra để giữ nội dung và Pause/Studio ordering. Chỉ build/kiểm tĩnh; không chạy tests/labs/browser/model hoặc cài các frameworks. [Báo cáo](FRAMEWORK_MAP_V5.md).

## Offline RL audit

Stage `offline_rl_v5.py` được áp dụng sau Mid-training và trước `framework_map_v5.py`. Source/guarded edits/quiz/studio data ở `curriculum_data/offline_rl_v5/`, worksheets ở `labs/offline_rl_v5/`. Stage sửa O1–O6, đưa summary/refs/quiz xuống cuối phần học và thêm O7–O9 sau O6, cùng navigation group. HTML diagram edits có exact old-text guards. Counts mới: 272/270/268 navigation/content/quiz; 311 Python, 28 GPU scripts, 189 standalone labs. Build nhúng code; không thực thi worksheets/tests/browser/simulator/model trong đợt này. [Báo cáo](OFFLINE_RL_FOUNDATIONS_AUDIT.md).


## Concept laboratories trong từng bài

Stage `interactive_labs_v5.py` đọc `curriculum_data/interactive_labs_v5/`, nhúng runtime JS/CSS và đăng ký 282 blocks `conceptlab` sau framework maps, trước khi tính progress IDs. 65 pure models phủ 270 trang; không thêm quiz, Python lab hoặc dependency. Dữ liệu placement có guards theo block gốc; không sửa trực tiếp HTML đã build.

Đã build và kiểm cú pháp/catalogue, rà các phép tính finite và preview 6 trang desktop/mobile. Không chạy lại pytest hoặc Python/GPU labs cho snapshot này. [Cách học, mapping và giới hạn kiểm tra](INTERACTIVE_LABS_V5.md).


## Rà soát World Models W1–W6

Stage `world_models_v5.py` áp sau `interactive_labs_v5.py`, trước progress registration. Dữ liệu ở `curriculum_data/world_models_v5/`; 6 worksheets ở `labs/world_models_v5/`. Chỉ sửa sáu lessons hiện có, với field/visualization guards; không đổi lesson IDs hoặc model count của các tương tác. Summary/refs/quiz được chuyển sau phần bổ sung. Snapshot: 272/270/268 navigation/content/quiz, 317 embedded Python, 28 GPU scripts, 195 standalone labs, 282 concept labs. Đã build và kiểm cú pháp/metadata tĩnh; không chạy tests/labs/browser/model/simulator. [Nội dung, nguồn và giới hạn](WORLD_MODELS_FOUNDATIONS_AUDIT.md).

## Rà sâu RLHF HF1–HF7

Stage cuối `rlhf_depth_v5.py` áp sau `world_models_v5.py`, trước progress registration. Dữ liệu ở `curriculum_data/rlhf_depth_v5/`; 7 worksheets mới ở `labs/rlhf_depth_v5/`. Chỉ sửa bảy lessons hiện có bằng old-value guards; giữ 8 video/slides panels và các worksheets cũ. Main refs/summary/quiz được chuyển sau phần bổ sung; video panels ở nguyên vị trí. Snapshot: 272/270/268 navigation/content/quiz, 324 embedded Python, 28 GPU scripts, 202 standalone labs, 282 concept labs/65 models. Đã build và kiểm cú pháp/metadata tĩnh; không chạy tests/labs/browser/model/judge API. [Nội dung, nguồn và giới hạn](RLHF_HF1_HF7_DEPTH_AUDIT.md).

## Bài mới, đào sâu và hoạt hình

Stage cuối `enrichment_v5.py` áp sau `rlhf_depth_v5.py`, trước progress registration. Dữ liệu ở `curriculum_data/enrichment_v5/`, worksheets ở `labs/enrichment_v5/`, runtime ở `animation_scenes_v5.js/.css`. Bài mới nằm trong bảy cặp file `.md`/`.json` khai báo ở `LESSON_PACKS`. Counts mới: 343/341/339 navigation/content/quiz. Test riêng: `test_enrichment_v5.py`. [Cách sửa và giới hạn](ENRICHMENT_V5.md).

## Giọng văn và công thức

Stage `voice_v5.py` áp sau mọi stage nội dung, ngay trước `journey_v5.py`. Nó thay phần chữ của 341 bài bằng nội dung ở `curriculum_data/voice_v5/<lesson-id>.md`, thay chữ dùng chung bằng `curriculum_data/voice_{shell,misc,viz}_v5.json` và `source_and_tests/voice_ui_v5.js`, rồi bật KaTeX cho các khung hiện ra sau. Muốn sửa câu chữ của một bài, sửa file `.md` của bài đó; sửa ở stage trước sẽ không thấy đổi. Kiểm tra: `voice_tool.py check` và `test_voice_v5.py` (thêm `--live-assets` để biên dịch công thức bằng KaTeX thật). [Cẩm nang](VOICE_V5.md).

## Sân chơi, hoạt cảnh đoán trước và mạch nối

Stage `journey_v5.py` áp sau `voice_v5.py`. Nó ghép 241 sân chơi (`source_and_tests/playgrounds_v5/`), phần dự đoán, con trượt và thử thách cho 148 hoạt cảnh (`source_and_tests/anim_play_v5/`) và lời nối của 341 bài (`curriculum_data/journey_v5/`). Bộ máy chung nằm ở `stage_v5.js/.css`. Kiểm tra nhanh: `journey_tool.py check|shot|text`; test riêng: `test_journey_v5.py`. [Cẩm nang](JOURNEY_V5.md).

Stage này cũng quyết định thứ tự menu: `curriculum_data/journey_v5/order.txt` ghi từng chương, `menu_v5.js` xếp lại `LESSONS` một lần sau khi mọi stage trước đã chèn bài. Vị trí chèn ở các stage trước không còn ảnh hưởng tới menu. [Cách đổi thứ tự](JOURNEY_V5.md#thứ-tự-menu).

Stage cuối cùng là `ux_v5.py`: địa chỉ từng bài, menu gập, tìm kiếm, bàn phím, lưu câu trả lời và ba mức của mỗi bài. [Các file và quy ước](UX_V5.md). Nó cũng ghép `study_v5.js`: đường học, ôn mỗi ngày, trạm kiểm tra và thuật ngữ. [Dữ liệu và quy ước](STUDY_V5.md). Trong test, dùng `go_to_lesson` và `open_details` ở `browser_helpers.py`, vì menu và các khối cuối bài nay được gập lại.

## Hoạt cảnh 3D

`source_and_tests/space_v5.js` là bộ máy 3D, viết trên three.js 0.188.0 (giấy phép MIT, bản đóng gói và giấy phép ở `source_and_tests/vendor/`). Các cảnh nằm trong `source_and_tests/anim_space_v5/`. Trang nhẹ chỉ tải `latest/v5/three.js` khi người học mở tới cảnh 3D đầu tiên.

```bash
# Chạy mọi bước, mọi lựa chọn, kéo mọi núm của cả 242 cảnh.
.venv/bin/python source_and_tests/space_tool.py check
```

```bash
# Chụp bước đầu, giữa, cuối của vài cảnh để xem bằng mắt.
.venv/bin/python source_and_tests/space_tool.py sheet build/xem.png ravine svd
```

`test_space_v5.py` mở trang thật: xoay, kéo núm, đổi qua bản phẳng, chạy khi không có WebGL, và kiểm tra cảnh nào cũng vẽ ra hình. Chi tiết ở [SPACE_V5.md](SPACE_V5.md).
