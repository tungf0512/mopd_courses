# learning-science
## Dùng AI như trợ giảng có thể bị phản biện
Một vòng học có ghi dấu trợ giúp gồm: tự thử một câu hỏi cụ thể; chỉ xin hint cho bước mắc; tự viết tiếp; đối chiếu với nguồn hoặc một phép kiểm độc lập; đóng trợ lý rồi giải thích lại và làm biến thể. Ghi rõ câu nào tự giải, câu nào có hint, câu nào đã xem toàn bộ đáp án. Mục tiêu là biết mình cần luyện bước nào, không phải chứng minh đã ít dùng công cụ hơn người khác.

Thử phản biện câu cố ý sai: “PPO clipping bảo đảm mọi ratio sau cập nhật đều ở[0,8;1,2]”. Đưa counterexample về ratio thực tế còn1,3 và nói clipping tác động surrogate/gradient ở case nào. Sau khi xem R4, đóng tài liệu rồi giải case A âm, ratio0,7. Nếu bạn chỉ lặp lại câu “clip không phải hard constraint” mà không tính được min và gradient, hãy quay lại worksheet thay vì tự đánh dấu đã hiểu hoàn toàn.

Với code AI sinh, yêu cầu giải thích shape, dependency và assumptions từng dòng; sau đó tự tìm một input làm lời giải sai. Lời AI khẳng định đã kiểm tra không phải execution log. Khi chưa chạy, ghi chưa chạy; khi dùng oracle cùng một lỗi logic với implementation, hai kết quả khớp chưa tạo bằng chứng độc lập. Bản nâng cấp này cung cấp lời giải và kiểm tra cho người học dùng, không tự chấm câu trả lời tự do hoặc chứng nhận năng lực từ độ dài đoạn viết.

# learning-science-lab
## Một buổi luyện có đủ retrieval, feedback và transfer
Chọn một mẩu nhỏ như causal mask hoặc gradient softmax, không chọn cả chương để kiểm ngay. Tự viết lời giải đầu tiên và ghi mức tự tin. Nếu bế tắc, dùng mức scaffold có hướng dẫn; sau khi sửa, ghi cụ thể lỗi thuộc định nghĩa, assumption, algebra, axis hay implementation. Lần tự giải tiếp theo cần số liệu hoặc shape khác, để không chỉ nhớ kết quả của ví dụ vừa xem.

Thẻ đánh giá riêng năm mặt: cơ chế, dẫn xuất, code, chẩn đoán và chuyển giao. Dùng rubric0–3 ở LT để mô tả bằng chứng cho từng mặt; không cộng điểm thành một nhãn mastery tự động. Một người viết code đúng nhờ reference có thể cần bài giải thích; người hiểu công thức có thể cần bài debug reduction. Chọn bài luyện dựa trên lỗi đã thấy, không dựa trên việc đọc thấy trôi chảy.

## Delayed task với lời giải độc lập
Sau khoảng giãn phù hợp, thử đề cache: batch2, query heads2, Dh4, cache length5, hai token mới. Scores có shape[2,2,2,7]; query absolute position5 phải cấm key6, query6 có thể nhìn keys0…6. Nếu chỉ tạo một square mask2×2, hợp đồng chưa đúng. Đáp án này là self-check của task, không phải chuẩn thời gian ôn tối ưu cho mọi người.

Khi có AI hỗ trợ, lưu prompt/hint hoặc mô tả trợ giúp đủ để diễn giải bài làm. So bài transfer độc lập trước/sau với rubric; không suy hiệu quả giáo dục của toàn website từ một phiên học cá nhân. Muốn nghiên cứu tác dụng thật, phần chính của LS đã nêu thiết kế đối chứng, delayed retention và novel transfer; giữ các giới hạn ấy khi báo cáo.

# resources
## Bộ đề cơ chế: cách dùng và rubric
Bộ đề tích hợp dưới đây nối tokenizer, Transformer, scaling và PPO/GRPO với các bài học tương ứng. Mỗi đề có yêu cầu, lời giải kỳ vọng và câu đổi giả định; hãy tự thử trước khi đọc phần giải. Bạn có thể luyện giải thích miệng rồi viết code, nhưng tốc độ nói hoặc ghi nhớ tên file không thay thế tính đúng. Với câu hỏi mở, nhiều implementation hợp lệ nếu thỏa hợp đồng và bạn giải thích được trade-off.

Chấm riêng correctness, assumptions, implementation, debugging và transfer theo thẻ ở LT. Ghi mức trợ giúp đã dùng. Những nhận xét tuyển dụng trong post là kinh nghiệm cá nhân; nhu cầu Python, thuật toán, systems hoặc toán còn phụ thuộc role và tổ chức. Mục tiêu của bộ đề là tạo bằng chứng năng lực kỹ thuật, không hứa một tỷ lệ đỗ hoặc thay mọi bài chuẩn bị khác.

# mr9
## Hồ sơ kết quả: tách điều đã làm khỏi điều định làm
Mỗi artifact phải trả lời dữ liệu đến từ đâu, model/tokenizer/framework revision nào, config/seed nào, metric và denominator là gì, và lệnh nào tạo ra nó. Giữ riêng ba nhãn: synthetic analytic fixture, CPU toy execution và model training/evaluation thật. Một file chứa số đúng theo công thức tự đặt chỉ xác nhận fixture đó, không phải kết quả tái lập paper hoặc baseline upstream.

So paired evaluation theo cùng problem IDs, budgets và decoding; sampling uncertainty trên các problems khác với training uncertainty giữa independent runs. Bài scaling có held-out configurations còn cần phân biệt với held-out examples bên trong mỗi run. Không dựng khoảng tin cậy từ một curve duy nhất hoặc biến chênh lệch một lần train thành kết luận robust.

Nếu chưa chạy do giới hạn phần cứng hoặc do quyết định bỏ qua execution, ghi trạng thái NOT_RUN và những gì đã review tĩnh. Kết quả test từ snapshot trước không được gắn sang source mới như thể đã chạy lại. Project templates của bản nâng cấp giữ điều này trong manifest và write-up để người tiếp tục làm có thể biết bước nào còn cần thực hiện.

# g7-capstone
## Ba project có sản phẩm nhỏ trước khi có câu chuyện lớn
Project thứ nhất audit tokenizer/mask: dựng tập chuỗi Việt/Unicode/whitespace/marker text, ghi round-trip convention và kiểm alignment giữa IDs, targets, mask. Baseline là pipeline hiện có; đối chứng là thay có kiểm soát một normalization/template/mask rule. Sản phẩm tối thiểu là lỗi tái hiện được hoặc một hợp đồng được mô tả rõ, không phải một kết luận rằng tokenizer nào tốt hơn mọi ngôn ngữ.

Project thứ hai so PPO–GRPO có kiểm soát: bắt đầu bằng fixed-batch gradient diagnostic, sau đó mới chọn môi trường/model, rollout budget, reward và protocol evaluation. So exact-value baseline, group baseline và normalization dưới settings được công bố; báo chi phí critic và generation riêng. Một case toy khác nhau về gradient không xếp hạng chất lượng reasoning LLM.

Project thứ ba khảo sát teacher routing/retention: khóa teacher snapshots, prompt domains, reference và schedule; đo từng domain qua các phase. Baselines gồm không cập nhật, single teacher, fixed mix và rule-based routing trước khi đề xuất proxy mới. Một project khả thi phải có một failure mode cụ thể và thí nghiệm có thể bác bỏ cơ chế bạn tin, không chỉ một biểu đồ average tăng.

## Artifact cần nộp và mức compute
Mỗi project có README vấn đề/giả thuyết, config, dataset provenance, source pins, lệnh tái hiện, phép kiểm correctness, metrics và limitations. `research_portfolio.py` cung cấp ba TOY artifacts xác định bằng công thức/code; mặc định không có kết quả đã chạy sẵn. Nó giúp người học tổ chức hồ sơ khi tự chạy, không tự cấp bằng chứng cho model lớn hoặc upstream frameworks.

Giữ CPU correctness làm điểm bắt đầu, MPS khi hỗ trợ và GPU training như một bước riêng có budget. Nếu không có GPU, vẫn có thể nộp counterexample, source map hoặc regression case có giá trị với kết luận giới hạn đúng. Hãy bắt đầu contribution nhỏ từ tài liệu, minimal reproduction hoặc test rồi đọc contribution policy của upstream trước khi đề xuất thay đổi lớn.

# mr10
## Từ một project local đến một báo cáo có thể xem xét
Chọn một trong ba đề tài ở D5 và viết trước câu hỏi có thể sai. Ví dụ “mask theo target sau shifting loại bỏ một lỗi supervision trên tập fixture đã định” hẹp nhưng kiểm được; “mask đúng cải thiện mọi LLM” rộng quá mức bằng chứng. Với routing, tách proxy reliability khỏi correctness đã đo và nêu trước metric worst-domain/retention, không chỉ chọn average thuận lợi sau khi xem results.

Kho project mẫu có config, manifest, protocol và write-up template. Lưu command, environment, source revisions, hashes và raw outputs cùng code tạo bảng. Phần abstract phải nói CPU toy, source audit hay LLM experiment thật. Nếu chưa execute, giữ ô results là chưa chạy và viết expected observations dưới dạng dự đoán; không điền số minh họa vào cột measured.

## Một bài viết kỹ thuật đáng đọc
Bản nháp nên đi theo vấn đề cụ thể → minimal reproduction → giả thuyết → baseline/ablation → kết quả và uncertainty → giới hạn → cách tái hiện. Gắn mỗi claim chính với artifact hoặc đoạn source; có ít nhất một alternative explanation và phép kiểm phân biệt nó. Negative result vẫn có giá trị khi nó loại một giả thuyết trong phạm vi protocol được mô tả trung thực.

“Build in public” là lựa chọn chia sẻ artifact/write-up sau khi đã đủ căn cứ; danh tiếng không được đo bằng số bài đăng trong rubric của khóa. Không cần công bố dữ liệu không có quyền chia sẻ hoặc dùng một title cường điệu để biến toy thành breakthrough. Một contribution nhỏ mà người khác kiểm được có thể là đầu ra tốt hơn một repo lớn thiếu hướng dẫn hoặc số đo nguồn gốc không rõ.

# mr3
## Bắt đầu failure analysis từ một baseline nhỏ
Trước một router phức tạp, giữ teacher, prompts, token budget và evaluation protocol rồi so no-update, single-teacher và fixed-mix. Tách chi phí teacher query/verifier khỏi update cost; đo loss theo teacher chưa đủ để kết luận student tốt hơn. Project routing/retention đi kèm D5/MR10 cung cấp một nơi ghi hypotheses, controls và artifact, không biến các con số toy thành mức tăng kỳ vọng của MOPD thực tế.

# mr7
## Cross-tokenizer project phải khóa đơn vị và alignment
Một audit có thể bắt đầu từ byte/character alignment trên chuỗi nhỏ, rồi kiểm mapping sang token spans của từng tokenizer. Không gán token chỉ sối của teacher tương ứng token chỉ sối của student khi segmentation khác. Ghi original bytes, normalization, special-token/template policy và cách aggregate probability/loss; source revisions là một phần dữ liệu của thí nghiệm.

Project byte codec trong bundle chỉ kiểm round-trip và shifting contract, chưa giải bài toán exact cross-tokenizer distillation. Để tuyên bố phương pháp mới, vẫn phải mô tả target distribution và estimator, cách xử lý ambiguous alignments và budget. Một lỗi tokenizer có thể thay đổi action space, vì vậy không luôn sửa được bằng một phép reshape logits.

# mr8
## Retention project: ghi cả lịch sử và một giới hạn năng lực có chủ đích
Toy portfolio dùng một scalar parameter cho hai domain có logitsθ và−θ, nên hai mục tiêu success cao cùng lúc bị xung đột trong family này. PhaseA khớp teacher A rồi phaseB khớp teacher B giúp minh họa thay schedule có thể làm hành vi cũ giảm; đây là ví dụ capacity conflict được thiết kế, không phải bằng chứng rằng mọi MOPD đều phải quên như vậy.

Khi chuyển sang model thật, đo ma trận checkpoint×domain, no-update baseline, single-domain/interleaved schedules và replay dưới cùng budget. Ghi phương án replay trade-off theo từng domain, gồm cả nơi kém hơn. Giữ riêng probability của toy, success count thực nghiệm và bootstrap uncertainty; không gọi một xác suất tính từ sigmoid là accuracy đã đo trên benchmark.
