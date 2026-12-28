# ĐÀI QUAN SÁT MOPD — TRỌN BỘ (v0–v5)

**Bắt đầu:** mở `latest/mopd-course-research-edition-v5-learning-science.html` trong trình duyệt.

Cần một tệp duy nhất để mang đi? Lấy `latest/mopd-course-v5-mot-tep.html`, mở được khi không có mạng.

**Phát triển local:** xem [hướng dẫn cài dependencies, build và test v5](docs/LOCAL_DEVELOPMENT.md).

Mới nhất: **chương mới về các biến thể của on-policy distillation**.

- 11 bài, OV1 tới OV11, đứng ngay sau chương Kimi. OV1 là tấm bản đồ: hai dạng công thức và sáu chỗ có thể vặn. Chín bài tiếp theo đi vào từng chỗ, và OV11 giúp chọn cách làm theo triệu chứng.
- Có mặt trong chương: Semi-OPD, SR-OPD, DIAL-OPD, SparseOPD, OPD khác tokenizer, EOPD, DrOPD, O³PD, Prep-OPD, MOPD-Router, Agentic-OPD, OPSD, BOPD, State-OPD, HINT, Composer 2.5, OPDVR, Residual Advantage, SD-OPD và MiMo-V2.6.
- Số liệu lấy từ chính các bài báo, kèm điều kiện đo. Mỗi bài có ví dụ tính tay, lab, hoạt cảnh 3D, sân chơi và bài code như các bài khác.

[Nguồn và mức kiểm chứng](docs/ENRICHMENT_V5.md)

Trước đó: **bài nào cũng có cảnh 3D, và 68 bài có thêm cảnh của riêng mình**.

- Trước đây 64 bài chỉ có hình phẳng. 46 hoạt cảnh phẳng của các bài ấy giờ có bản 3D, nên cả 365 bài đều có ít nhất một cảnh xoay và kéo được. Tổng cộng 242 trong 252 hoạt cảnh đã ở trong không gian ba chiều.
- 68 bài trước đây chỉ có một cảnh dùng chung với nhiều bài khác. Mỗi bài có thêm một cảnh mới về đúng ý khó hình dung nhất của bài, đặt ngay cuối mục vừa giảng ý đó, dùng lại con số của ví dụ tính tay trong bài.
- Vài cảnh để thử: khoảng tin cậy rơi xuống từ ngọn đồi kết quả (MC1), máng loss có vô số đáy được ridge uốn thành cái bát (LA2), cổng thăm dò khép dần qua từng ván (R8), bập bênh của tín hiệu teacher bị chặn (KC2).

[Cách đặt một cảnh riêng vào bài](docs/SPACE_V5.md#cảnh-riêng-của-một-bài)

Trước đó: **hoạt cảnh 3D, cầm và xoay được**.

- 128 trong 184 hoạt cảnh được dựng lại trong không gian ba chiều, và chúng có mặt ở 301 bài. Chiều thứ ba luôn mang một nghĩa: loss cao hay thấp, thời gian, lớp của mô hình, hoặc một tham số thứ hai mà hình phẳng phải bắt bạn bấm chọn từng giá trị.
- Kéo nền để xoay. Kéo các quả bóng có quầng sáng để đổi một đại lượng thật, rồi xem con số và lời dẫn tính lại. Chạm vào từng vật để biết nó là gì.
- 16 sân chơi cũng chuyển sang 3D. Mười một hoạt cảnh vẫn hợp với hình phẳng hơn thì có thêm núm kéo ngay trên hình.
- Bản phẳng vẫn còn: nút "Xem phẳng" ở mỗi cảnh, và trang nhớ lựa chọn của bạn. Máy không có WebGL thì cảnh được vẽ đơn giản hơn, vẫn xoay và kéo được.

[Cách hoạt động và cách viết một cảnh 3D](docs/SPACE_V5.md)

Trước đó: **24 bài mới, và một lượt biên tập lại cả khóa cho hai kiểu người học**.

- 24 bài cho tám mảng trước đây còn trống: tối ưu sau AdamW (OP4), ảnh vào Transformer (VL1–VL2), nén mô hình (QZ1–QZ3), gộp trọng số (MG1–MG3), suy luận lúc chạy (RS1–RS4), gọi công cụ (TC1–TC2), diễn giải mô hình (IN1–IN4) và an toàn sau huấn luyện (SA1–SA5). Bài nào cũng có ví dụ tính tay, lab, hoạt cảnh và sân chơi riêng, câu hỏi có lời giải cho từng đáp án sai, bảng ký hiệu và bài code.
- Cả 341 bài cũ được đọc lại với hai người học trong đầu: một bạn hay hụt bước và một bạn muốn biết ý này nối với ý nào. Các phép biến đổi có thêm bước giữa, thuật ngữ được giải thích ở lần đầu gặp, và những ý trùng nhau giữa các chương được gọi tên.
- Hai loại hộp mới trong bài: "Chậm lại một nhịp" giảng lại bước khó nhất bằng một ví dụ nhỏ hơn, "Nối rộng ra" chỉ sang một miền khác hay một bài khác.
- Lời dẫn đầu bài và cuối bài của gần một trăm bài được viết lại. Mục "Cần biết trước" và "Được dùng lại ở" giờ nói lý do cho từng bài được dẫn.

[Bài mới và nguồn](docs/ENRICHMENT_V5.md) · [Giọng văn và hai loại hộp](docs/VOICE_V5.md)

Trước đó: **học sâu hơn, không chỉ học thêm**.

- Trước khi hiện đáp án, trang hỏi bạn chắc tới đâu. Câu chắc chắn mà sai được đánh dấu riêng, vì sửa được chính những câu ấy thì nhớ lâu nhất. Muốn bỏ bước này thì tắt ở đầu phần câu hỏi.
- Câu sai trong phần Ôn hôm nay quay lại cho tới khi bạn trả lời đúng. Trăng tròn giờ cần ba ngày khác nhau mà bạn vẫn nhớ được bài.
- Trước tóm tắt cuối bài, bạn tự viết ra những ý mình còn nhớ rồi mới mở ra so.
- Có sáu bộ "Chọn cách nào?". Các tình huống trong mỗi bộ lấy từ nhiều chương trộn lẫn, vài câu đi thành cặp chỉ khác nhau một chi tiết. Có thêm 15 ví dụ mẫu, mỗi lần làm lại thì che thêm một bước để bạn tự đi.
- Thêm 60 bài nằm cạnh các đường học đã có câu hỏi viết lại, bảng ký hiệu, phần đào sâu và bài code.

[Cách hoạt động](docs/LEARN_V5.md)

Trước đó: **làm được việc thật**.

- Mỗi bài trên các đường học có một bài code chạy ngay trên trang, sai chỗ nào được nói bằng lời. [Cách hoạt động](docs/RUN_V5.md)
- Một dự án sáu chặng: tự dạy một GPT tí hon cộng và trừ, chạy trên CPU. [Dự án](docs/PROJECT_V5.md) · [Mã nguồn](project/README.md)
- Bài học tách phần lõi khỏi phần đào sâu, mục lục đi theo chỗ đang đọc, chọn sai câu nào cũng biết mình nhầm ở đâu. [Cách viết](docs/QUIZ_V5.md)
- Trang mở lần đầu chỉ tải khoảng 1 MB, trước đây là 5,4 MB. Bài đã mở xem lại được khi mất mạng. [Cách tách tệp](docs/SPLIT_V5.md)

Trước đó: **chọn đích rồi mới học**. Trang hỏi bạn muốn làm được gì, rồi chỉ giữ lại 15 đến 32 bài cần cho đích đó. Mười hai câu chẩn đoán cho biết nên bắt đầu từ đâu. Học xong một bài, vài câu tự quay lại trong phần "Ôn hôm nay". Có năm trạm kiểm tra, và chạm vào từ gạch chấm để xem nghĩa. 341 câu hỏi trên các đường học đã được viết lại. [Cách hoạt động](docs/STUDY_V5.md) · [Cách viết câu hỏi](docs/QUIZ_V5.md).

Trước đó: **học dễ đi hơn**. Mỗi bài và mỗi mục có địa chỉ riêng để gửi hoặc đánh dấu. Menu gập theo mười phần, trang chủ có nút "Học tiếp", ô tìm kiếm hiểu chữ không dấu. Câu trả lời được lưu lại, và mỗi bài có ba mức: đã học, đã nắm, còn nhớ. [Cách hoạt động](docs/UX_V5.md) · [Bộ hướng dẫn cho năm người học thử](docs/USER_TEST_KIT.md) · [Các đề xuất tiếp theo](docs/LEARNING_EXPERIENCE_SUGGESTIONS.md).

Trước đó: **menu đi từ nền tảng lên**. Toán đứng trước, rồi tới học sâu, Transformer, huấn luyện LLM, học tăng cường, học từ sở thích, và cuối cùng là GRPO, chưng cất cùng các nhánh nghiên cứu. Mỗi bài chỉ nối tiếp những bài đã đứng trước nó. Mã bài và tiến độ đã lưu giữ nguyên. [Cách đổi thứ tự](docs/JOURNEY_V5.md#thứ-tự-menu).

Trước đó: **mỗi bài đều có chỗ để bạn tự tay thử**. Cả khóa có thêm 241 sân chơi: kéo, bấm, chơi từng lượt, với hai hoặc ba nhiệm vụ nhỏ mỗi cái. 148 hoạt cảnh nay hỏi bạn đoán trước rồi mới trả lời, và bạn tua, đổi tham số, so hai phương án ngay trên hình. Đầu và cuối mỗi bài có lời nối kể rõ bài này tiếp ý nào và mở sang đâu. [Cách viết, cách sửa và kiểm tra](docs/JOURNEY_V5.md).

Trước đó: **toàn bộ 341 bài được viết lại** theo giọng người thầy ngồi cạnh: mỗi bài mở bằng một câu hỏi hoặc tình huống, mỗi mục có lời dẫn, công thức đi sau trực giác và có số thay vào ngay. Mọi ký hiệu toán trong bài, câu hỏi, mô hình và hoạt cảnh đều hiện bằng KaTeX. [Cách viết, cách sửa và kiểm tra](docs/VOICE_V5.md).

Trước đó: **30 bài** viết từ paper, bài viết và mã nguồn 2026, gồm hai chuỗi học từ gốc **Mixture of Experts** (MX1–MX5) và **Diffusion & Flow Matching** (DF1–DF9), cùng 16 bài ghi chép thực chiến (FN1–FN5, AG9–AG13, KD8–KD10, IT10–IT11, SD9). [Danh sách, nguồn và giới hạn](docs/ENRICHMENT_V5.md#moe-diffusion-flow-matching-và-ghi-chép-thực-chiến).

Cùng ngày 23/12/2026: ba chương với **27 bài**: **Agentic RL** (AG1–AG8), **RSI · hệ thống tự cải tiến** (SI1–SI7) và **RL mở rộng** (R18–R29). [Danh sách, nguồn và giới hạn](docs/ENRICHMENT_V5.md#ba-chương-mới--23122026).

Ngày 22/12/2026: **14 bài mới**, **47 bài được đào sâu** và hoạt cảnh chạy từng bước trên mọi trang nội dung, hiện có **148 hoạt cảnh**. [Chi tiết, cách sửa và giới hạn](docs/ENRICHMENT_V5.md).

Mỗi trang nội dung nay có phần **Thử để hiểu**: **355 khối tương tác / 66 mô hình** trên **341 trang**, gồm 21 khối ở O1–O9. Kéo tham số, dự đoán số, mở phép tính từng bước và ghim A/B để so sánh. [Hướng dẫn và phạm vi kiểm tra](docs/INTERACTIVE_LABS_V5.md).

Bản v5 hiện có **341 trang nội dung**, bộ đếm **339 bài có quiz**, gồm RL/RLHF/distillation, các nền tảng toán/ML/Transformer và **IT1–IT9 về Information Theory/Entropy/Cross-Entropy/KL**. Bổ sung **KD6 về BinaryOPD/C-MOPD** từ paper người học cung cấp. Xem [bài học mới và phạm vi kiểm tra](docs/KL_FREE_OPD_PAPER_LESSON.md).

Đã rà sâu **World Models W1–W6**: belief/uncertainty/MPC, RSSM và Dreamer estimators, MuZero search/targets, DT causal/return contracts, VLA action grounding và physical-law evaluation. Viết lại 33 quiz, thêm 24 quiz và 6 worksheets; sửa scope các toy visualizations. [Báo cáo và nguồn](docs/WORLD_MODELS_FOUNDATIONS_AUDIT.md).

Đã rà sâu **RLHF HF1–HF7**: feedback populations, reward identifiability/noise, KL objective/gradient, PPO masks/baselines, selection distributions, AI-judge protocol và evaluation khi thiếu nhãn. Thêm 35 câu quiz, 7 worksheets và cập nhật 21 studio prompts; giữ nguyên video/slides Nathan Lambert. [Báo cáo, nguồn và giới hạn kiểm tra](docs/RLHF_HF1_HF7_DEPTH_AUDIT.md).

Đợt rà soát Chương 11 nối 26 bài chính/liên quan, mở rộng 14 bài và thêm **SY1–SY2** về retention evidence và selection validity. Làm sâu decision map, reward–KL gap identity, margins/uncertainty, holdout/search/stopping contracts và capstone artifacts. [Bản đồ cập nhật](docs/CHAPTER_ELEVEN_SYNTHESIS_AUDIT.md).

Đợt rà **MR1–MR15** làm sâu cả 15 bài, thêm **RF1–RF2** về moving-objective gradients và collective credit, 42 câu quiz mới cùng 5 lab Python. Làm rõ teacher/router detach, finite-step constraints, support normalization, CSD và joint-policy/GKPO. [Bản đồ cập nhật](docs/MR_RESEARCH_FOUNDATIONS_AUDIT.md).

Hai bài **HS/LS** được làm sâu về mục tiêu học, claim/source verification, AI assistance, memory/transfer, feedback, calibration và assessment. Thêm 14 câu quiz cùng 2 lab; giữ nguyên IDs và bộ đếm bài. [Bản đồ cập nhật](docs/HS_LS_STUDY_FOUNDATIONS_AUDIT.md).

Đợt rà **F1–F8 và R1–R14** làm sâu cả 22 bài, thêm **R15–R17** về model-based planning, average reward và constraints/risk. Bổ sung 62 câu quiz cùng 6 lab; summary/quiz được đưa sau phần học. [Bản đồ cập nhật](docs/F_RL_FOUNDATIONS_AUDIT.md).

Nhánh mới **MT1–MT6 về Mid-training** bổ sung CPT/DAPT/TAPT, data mixtures, continuation/replay, long context, synthetic reasoning và evaluation; có 36 quiz, 18 studio prompts và 6 worksheet. [Nội dung và nguồn nghiên cứu](docs/MID_TRAINING_FOUNDATIONS.md).

Đợt rà soát Chương 10 nối 30 bài chính/liên quan, mở rộng 17 bài và thêm **KC1–KC3** về effort/budgets, clipped-gradient contracts và partial rollouts. Sửa effort/controller guarantees, scalar clip so gradient/update, all-K eligibility và scope top-k evidence. [Bản đồ cập nhật](docs/CHAPTER_TEN_KIMI_AUDIT.md).

Đợt rà soát Chương 9 nối 28 bài chính/liên quan, mở rộng 15 bài và thêm **DS1–DS2** về full-vocabulary memory/reduction và recovery correctness. Sửa FP4 scope, hidden/head reconstruction, length-selection assumptions và WAL/tool/trainer commit boundaries. [Bản đồ cập nhật](docs/CHAPTER_NINE_DEEPSEEK_AUDIT.md).

Đợt rà soát Chương 8 làm sâu bài Nemotron và các nhánh liên quan: 26 bài trong phạm vi, mở rộng 15 bài, thêm **NE1–NE2** về efficiency accounting và rollout scheduling. Sửa Table3 comparators, stage/teacher provenance, sampled-token objective và giới hạn của step-efficiency claims. [Bản đồ cập nhật](docs/CHAPTER_EIGHT_NEMOTRON_AUDIT.md).

Đợt rà soát Chương 7 rà 26 bài, làm sâu 15 bài và thêm **CS1–CS2** về factorial ablation và benchmark evidence. Sửa Self/ORM/teacher-utility claims, bổ sung GLM stage config và sửa nhãn HLE không tool. [Bản đồ cập nhật](docs/CHAPTER_SEVEN_CASE_STUDIES_AUDIT.md).

Đợt rà soát Chương 6 rà 31 bài, làm sâu 20 bài và thêm **MI1–MI3** về multi-task objectives/Pareto, teacher complementarity và conditioning/composition. Làm rõ Self/EMA anchors, retention metrics và sửa widget pooling. [Bản đồ cập nhật](docs/CHAPTER_SIX_MOPD_AUDIT.md).

Đợt rà soát Chương 5 rà 26 bài, mở rộng 16 bài và thêm **TM1–TM3** về policy laws/prefix ratios, selection bias và numerical/router audit. Sửa công thức, code và widget IcePop để phân biệt indicator với full correction weight. [Bản đồ cập nhật](docs/CHAPTER_FIVE_MISMATCH_AUDIT.md).

Đợt rà soát Chương 4 rà 35 bài, mở rộng 18 bài và thêm **KL1–KL3** về group/tail decomposition, Fisher/trust geometry và kiểm toán phép đo KL. Sửa cách diễn giải trong hình tương tác và quiz. [Bản đồ cập nhật](docs/CHAPTER_FOUR_KL_AUDIT.md).

Đợt rà soát Chương 3 kiểm 32 bài, mở rộng 26 bài và thêm **OD1–OD3** về gradient sequence, learner states/replay và teacher queries. [Bản đồ cập nhật](docs/CHAPTER_THREE_OPD_AUDIT.md).

Đợt rà soát Chương 2 kiểm 37 bài, mở rộng 29 bài và thêm **GR1–GR3** về group sampling, credit theo prefix và truy vết optimizer update. [Bản đồ cập nhật](docs/CHAPTER_TWO_GRPO_AUDIT.md).

Đợt rà soát Chương 1 kiểm 81 bài, mở rộng 26 bài và thêm **MC1, ST1, LM1, LM2** về Monte Carlo, suy luận thống kê, dữ liệu pretraining và đánh giá likelihood. [Bản đồ cập nhật](docs/CHAPTER_ONE_FOUNDATIONS_AUDIT.md).

Đợt Information Theory thêm **9 bài, 9 lab CPU, 36 quiz, 27 prompt**, cùng 35 field/object edits có guard trong F2/KL/U4. Nội dung nối coding/joint/conditional information với proper log-loss, support/divergences/variational/continuous/sequence identities và đo lường. Đã build và kiểm cú pháp; **không chạy test/lab theo yêu cầu**.

Đợt Linear Algebra/Probability/Calculus trước đó thêm **9 bài, 9 lab CPU, 36 quiz, 27 prompt** và 38 field/object edits có guard trong B1/F1/F3/M2. Nội dung nối spaces/projection/SVD với events/moments/densities và limits/curvature/expectation derivatives. Đã build và kiểm cú pháp; **không chạy test/lab theo yêu cầu**.

Đợt Tokenization/Embedding trước đó thêm **6 bài, 6 lab CPU, 24 quiz và 18 prompt**, cùng 12 field/object edits có guard trong B2. Nội dung nối Unicode/pipeline, BPE/WordPiece/Unigram với lookup gradients, representation objectives và sentence retrieval. Đã build và kiểm cú pháp; **không chạy test/lab theo yêu cầu**.

Đợt SFT/Transformer trước đó thêm **7 bài, 7 lab CPU, 28 câu quiz và 21 prompt Learning Studio**, cùng 23 field/object edits có guard trong B4/F6/F7/F8/N5/FW3. Nội dung nối architecture/backward/block geometry với conditional MLE, chat spans, packing/reductions và LoRA/QLoRA. Video Nathan Lambert vẫn gắn vào 43 bài phù hợp. [Bản đồ video](docs/NATHAN_LAMBERT_VIDEO_GUIDE.md). Bản này đã build và kiểm cú pháp; **không chạy bộ test/lab theo yêu cầu**.

Đợt [nền tảng PPO/GRPO](docs/PPO_GRPO_FUNDAMENTALS_AUDIT.md) trước đó thêm 5 bài, 5 lab, 20 câu quiz, 15 prompt và 64 chỉnh sửa có guard, từ performance difference/clipping tới group statistics, KL graph và loss weighting.

Đợt trước đã [bổ sung nền tảng distillation](docs/DISTILLATION_FUNDAMENTALS_AUDIT.md): 5 bài, 5 lab, 20 câu quiz, 15 prompt và 75 chỉnh sửa có guard, từ soft targets/temperature tới teacher pooling, scoring contract và capacity/transfer.

Đợt trước đã [bổ sung HF1–HF7](docs/RLHF_FUNDAMENTALS_AUDIT.md) với 7 lab CPU, 28 câu quiz và sửa 38 mục nội dung/quiz trong 4 bài liên quan. [Đợt RLVR/video](docs/RLVR_RLHF_UPDATE.md).

Ở snapshot trước, đã [rà soát toàn bộ nội dung v5](docs/COURSE_CONTENT_REVIEW.md), mở rộng 69 bài và bổ sung kiểm tra độ đầy đủ, công thức, ví dụ Python.

Đã [triển khai kế hoạch cải thiện nội dung](docs/V5_IMPLEMENTATION_UPDATE.md): thêm B7/CL1–CL3, mở rộng 42 trang, 12 lab mới và các bài tập/source walkthrough/project. **Bản cập nhật này không chạy bộ test theo yêu cầu.** [Kế hoạch](docs/CONTENT_IMPROVEMENT_PLAN.md) · [Backlog 16 đầu việc](curriculum_data/MOPD_v5_Improvement_Backlog.csv).

Thư mục:

- `latest/` — website phiên bản mới nhất, có Learning Science v5.
- `versions/` — bản gốc và các phiên bản Research Edition v1–v4 để đối chiếu.
- `docs/` — README các phiên bản và Learning Science research notes.
- `curriculum_data/` — các CSV về mức bao phủ bài học.
- `labs/` — ví dụ và lab Python (MOPD, RLCR, v2 examples).
- `previews/` — hình kiểm tra giao diện qua các phiên bản.
- `source_and_tests/` — script xây và test của v5 (dành cho người chỉnh sửa).
- `MANIFEST_SHA256.txt` — checksum các file đi kèm.

**Lưu ý:** Một số tài nguyên của HTML (ví dụ Google Fonts / KaTeX CDN) cần Internet; đăng nhập/đồng bộ chỉ hoạt động khi có backend phù hợp. Các kết quả lab minh họa không thay thế việc tái lập kết quả các papers.

Bản gốc và từng phiên bản được giữ tách biệt, không ghi đè. Các zip lịch sử không được lồng vào vì nội dung đã được giải nén thành các thư mục tương ứng.

Bản đồ **118 framework/công cụ** đã được thêm ở đầu Chương 1–11 và các nhóm chuyên đề: mỗi nơi có lựa chọn bắt đầu, danh sách mở rộng theo vai trò và link chính thức. [Danh mục và phạm vi kiểm tra](docs/FRAMEWORK_MAP_V5.md).

Đã rà sâu **O1–O6 Offline RL**, thêm **O7–O9** về BCQ/BEAR constraints, MOPO/MOReL và Decision Transformer/RvS. Có 36 câu quiz mới, 27 studio prompts và 9 worksheets; sửa các scope/gradient/data-sampling claims. [Báo cáo và nguồn](docs/OFFLINE_RL_FOUNDATIONS_AUDIT.md).
