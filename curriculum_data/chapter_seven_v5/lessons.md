# cs-ablation-design
## Một so sánh có thể trả lời câu hỏi nào?

MiMo-V2-Flash và GLM-5 là hai hệ thống khác initialization, data, teachers, loss và infrastructure. Việc một report dùng OPD cộng outcome advantage còn report kia mô tả teacher-gap distillation chưa đủ nhận dạng tác động riêng của ORM. Để hỏi một component có giúp không, trước tiên định nghĩa quantity cần ước lượng: chất lượng sau cùng dưới budget cố định, tốc độ đạt một threshold, hay direction của một update trên fixed batch. Ba câu hỏi có thể cho ba kết luận khác nhau mà không mâu thuẫn.

Gọi O là bật/tắt teacher supervision và R là bật/tắt outcome-reward term tại một integration stage đã định. Y_or là mean evaluation score của recipe với cấu hình(o,r), dưới cùng population và protocol. Chỉ số này không phải token advantage hoặc training loss; nó là outcome đã chọn trước. Muốn diễn giải differences như component effects, cần kiểm soát những thay đổi đi cùng treatment, replication và assignment của runs. Tên gọi ablation không tự cấp causal identification.

## Factorial 2×2 làm lộ interaction

Dựng bốn synthetic cell means: Y_00=50, Y_10=58, Y_01=54 và Y_11=65. Bật ORM khi không có OPD tăng4 điểm; bật ORM khi đã có OPD tăng7 điểm. Effect của OPD khi không có ORM là8 điểm, còn khi có ORM là11 điểm. Một câu “ORM tăng bao nhiêu?” cần nói đang ở setting nào, hoặc đang average qua settings theo weights nào.

$$\Delta_{R|O=0}=Y_{01}-Y_{00},\quad\Delta_{R|O=1}=Y_{11}-Y_{10},\quad I=Y_{11}-Y_{10}-Y_{01}+Y_{00}.$$

Trong fixture, interaction I=3 điểm. Additive prediction từ base50 cộng8 cộng4 sẽ là62, khác observed cell mean được đặt là65. Nếu viết model bão hòa với o,r thuộc{0,1}, Y_or=β₀+β_Oo+β_Rr+β_ORor, các coefficients lần lượt50,8,4,3. Đây là coding0/1; dùng factors−1/+1 sẽ cho coefficients khác và cần quy đổi. Không tráo coefficient convention với simple effect đang muốn báo.

Positive interaction trên score scale này chỉ nói component effects không cộng tuyến tính ở scale đó. Nó không chứng minh hai gradient vectors luôn đồng thuận, không nhận dạng một biological hay neural mechanism, và có thể khác nếu outcome được biến đổi nonlinear. Ngược lại, I=0 tại bốn means chưa chứng minh mọi examples hoặc domains không có interactions. Vector domain scores vẫn cần giữ như [MI1](lesson:mi-objectives).

## Có ba arms chưa chắc đã có full factorial

Một plot gồm ORM-only, OPD-only và combined có ba cells01,10,11. Nó có thể cho conditional contrasts11−10 và11−01 nếu các arms thực sự comparable. Nhưng thiếu cell00 thì chưa tính được interaction I. Nếu không-update base được đánh giá trong một bảng khác, không tự lấy nó làm Y_00 khi các arms có thời gian training hoặc regularization khác. Định nghĩa cell00 phải ghi hành động thực tế trong training slot: giữ weights, optimize auxiliary term hay chạy một baseline khác.

MiMo Figure6 có các curves ORM-only, MOPD without outcome rewards và MOPD kết hợp. Cần đọc evidence này, không nói report hoàn toàn không có ablation. Tuy nhiên để tái lập hoặc quy kết effect size, vẫn cần data, schedules, seeds, weights và budget contracts tương ứng. Cross-report comparison với GLM là một tầng evidence khác. [Chương7](lesson:mimo) tách facts trong nguồn, quantities tự suy và những chi tiết chưa được xác định.

## Budget matching là chọn estimand

Cùng số optimizer steps kiểm một câu hỏi khác cùng tổng GPU-hours. OPD arm có thêm teacher forwards; ORM arm có verifier hoặc scorer cost; combined arm có thể dùng cả hai. Cố định mọi costs cùng lúc có thể bất khả thi. Chọn một primary budget và báo các trục còn lại: generated/scored tokens, teacher/ORM queries, updates và wall-clock. Nếu đổi số prompts để bù cost, treatment đã gồm data exposure policy; ghi rõ đó là cost-constrained recipe effect.

Frozen replay pool hữu ích để so local gradients hoặc optimizer behavior trên đúng same rows. Một full on-policy training comparison cần each arm thu states theo policy của nó; giữ mãi trajectories từ một arm có thể chuyển câu hỏi sang off-policy replay. Dữ liệu sau treatment là một phần của total recipe effect. Không yêu cầu hai arms có identical rollouts để gọi controlled experiment, nhưng phải giữ collection protocol, prompt population và source versions rõ ràng.

## Replication ở tầng nào?

Nhiều evaluation responses từ một checkpoint giúp đo decoding variability, không tạo thêm independent training runs. Để estimate variability của recipe, cần independent runs hoặc một thiết kế replication phù hợp. Có thể dùng cùng initial checkpoints/seeds theo blocks để giảm nuisance variation, nhưng randomness diverges khi trajectories khác; same seed không chứng minh entire training noise được ghép cặp hoàn hảo. Lưu run IDs và pairing rule thực tế.

Một cell chỉ có một training run chưa cho variance giữa runs của cell ấy. Fit đúng bốn means bằng model có bốn coefficients cũng không tạo residual degrees of freedom để estimate noise từ fit đó. Evaluation uncertainty còn có thể ước lượng từ problem-level observations nếu sampling assumptions phù hợp, nhưng nó trả lời population/evaluation question khác. [MR9](lesson:mr9) phân biệt problem uncertainty và training uncertainty.

## Phản chứng một mechanism claim

Nếu claim là ORM sửa teacher errors, hãy đánh giá independently verified cases có teacher sai, đồng thời đo regression ở teacher-correct cases. Nếu claim là Self anchor chống drift, dùng fixed anchor alternatives cùng same query populations và giữ schedules có thể đối chiếu. Nếu claim là checkpoint restoration, đánh giá task matrix trước/sau recovery cùng no-update/replay baselines. Một mean score tăng trên toàn suite chưa tự xác nhận mechanism cụ thể nào.

Chọn primary contrasts trước khi xem final test. Giữ hyperparameter search cost cùng rule chọn checkpoint, báo các arms thất bại và outcomes đã hứa. Khi một component chỉ giúp một domain nhưng hại domain khác, kết luận theo vector ấy thay vì đổi aggregation weights sau khi thấy kết quả. Từ một case study hay đến một khuyến nghị dùng được cần một thí nghiệm cụ thể, chứ không chỉ một câu chuyện giải thích hợp lý.

# cs-benchmark-evidence
## Đọc một hàng trước khi đếm số hàng thắng

Table7 của MiMo có student before, best teacher, student after và chênh student-after trừ best-teacher. Hai differences khác nhau cần giữ riêng. AIME2025: student từ89,3 tới94,1, tăng4,8 điểm so before; so best teacher93,9 thì tăng0,2 điểm. BrowseComp: student từ42,5 tới45,4, tăng2,9 điểm nhưng vẫn thấp hơn best teacher51,7 là6,3 điểm. Cùng một row có thể vừa cải thiện so base vừa chưa đạt teacher reference.

Best teacher label là loại model được report gắn cho người đứng đầu row, không phải danh sách teacher chắc chắn được router sử dụng ở mọi training example. Các rows có thể chọn các teachers khác nhau, nên cột best-teacher không nhất thiết là một policy deployment duy nhất. Muốn nói một student đã hơn một teacher cụ thể trên toàn suite, cần giữ teacher identity và evaluation protocol ở đúng comparison ấy.

## Điểm phần trăm, relative gain và error reduction

Nếu score là tỷ lệ phần trăm cùng định nghĩa, tăng93,9% lên94,1% là0,2 percentage points. Relative increase của success rate là0,2/93,9, khoảng0,213%. Relative reduction của error rate là0,2/(100−93,9), khoảng3,28%. Ba con số đều có thể tính đúng nhưng trả lời ba câu hỏi khác nhau. Không gọi0,2 điểm là0,2% error reduction hoặc dùng relative gain mà bỏ denominator.

Nếu mỗi score chỉ được làm tròn một chữ số thập phân, displayed difference0,2 chưa xác định exact unrounded difference. Với rounding-to-nearest thông thường, hai displayed intervals cho difference xấp xỉ trong khoảng0,1 tới0,3 điểm, tùy tie convention. Rounding interval không phải confidence interval. Nó mô tả độ chính xác hiển thị, chưa chứa uncertainty do test problems, decoding hoặc training seeds.

## Hai accuracies giống nhau chưa cho cùng paired evidence

Giả sử teacher đúng60/100, student đúng64/100 trên cùng100 independent problems với binary scoring. Case A: student sửa4 problems teacher sai, không làm sai thêm problem nào teacher đúng. Case B: student sửa20 nhưng regress16. Both cases có difference4 điểm; cấu trúc disagreement lại khác. Với d_i=student_correct−teacher_correct, d_i thuộc{−1,0,1}, mean bằng0,04 trong cả hai cases.

$$\widehat{\mathrm{SE}}(\bar d)=\sqrt{\frac{\sum_i d_i^2-n\bar d^2}{n(n-1)}}\qquad(n>1,\ \text{independent problem pairs}).$$

Case A có sum d_i²=4 nên estimated SE khoảng1,97 điểm phần trăm; case B có sum d_i²=36 nên khoảng6,02 điểm. Đây là sample-based SE theo assumptions đã nêu, không tự làm normal approximation đáng tin khi discordances ít. Nếu nhiều variants cùng một problem family hoặc nhiều responses cùng prompt, cluster/aggregation cần được định nghĩa lại. Các numbers này là fixture tự suy, không là uncertainty của Table7 thật.

Trong một exact paired binary check, conditional trên m discordant pairs và null rằng hai hướng discordance có probability như nhau, count theo một hướng là Binomial(m,1/2). Với4 fixes và0 regressions, two-sided tail probability theo symmetric exact rule là2/16=0,125. Nó không phải probability null hypothesis đúng và không xác nhận “không có effect”. Không suy p-value hoặc confidence interval của paper chỉ từ hai rounded aggregate scores thiếu paired rows.

## Chọn best teacher có thể tạo winner's curse

Giả sử hai candidates có cùng true quality50 nhưng mỗi validation estimate là40 hoặc60, mỗi mức probability1/2, independent giữa candidates. Có bốn equally likely pairs: (40,40),(40,60),(60,40),(60,60). Expected maximum displayed estimate là55, dù true quality của candidate được chọn vẫn50. Selection theo noise làm estimate của winner lạc quan. Đây là ví dụ về selection bias, không là allegation rằng Table7 được tạo bằng process ấy.

Nếu dùng test để chọn teacher/seed/checkpoint rồi báo chính score cao nhất trên test ấy, uncertainty sau selection chưa giống uncertainty cho một model đã khóa từ trước. Chọn trên dev, đánh giá trên independent test; hoặc công bố selection protocol và toàn bộ candidates/runs khi thích hợp. Teacher pool có skills thật khác nhau có thể tạo legitimate gains, nên không coi mọi best-of-K improvement là noise. Vấn đề là đo quantity nào với dữ liệu dùng ra quyết định nào.

## Win count không phải một effect size chung

Student cao hơn best-teacher ở8/12 rows là một descriptive count. Nó không cho mỗi row cùng sample size, cùng metric variance hoặc cùng deployment utility. Một judge preference score, một math accuracy và một agent resolved rate không tự thành cùng đơn vị chỉ vì hiển thị trong[0,100]. Muốn aggregate, định nghĩa task weights/normalization trước và giữ raw per-task differences, regressions cùng uncertainty khi có dữ liệu.

Nhãn Self thắng nhiều rows cũng chưa chứng minh calibration là nguyên nhân. Calibration cần probabilities được đối chiếu với đúng observed events và population; token likelihood calibration, final-answer correctness và preference probability không là một biến ngẫu nhiên. Benchmark rank khác teacher usefulness trên student states, như [MI2](lesson:mi-teacher-complementarity) và [MR4](lesson:mr4) phân tích.

## Ghi evidence card có thể đọc lại

Với mỗi claim, lưu report version/section/table, checkpoint, task protocol, score units, before/after comparator và selection rule. Phân biệt tác giả báo numerical result, khóa học tự tính một difference, và hypothesis giải thích mechanism. Ghi rõ thiếu paired rows, seed replication hoặc confidence interval nào; không dựng thêm error bars từ assumptions chưa được cung cấp.

Một bảng benchmark hữu ích cho hypothesis generation và mô tả trade-offs. Muốn suy component effect, dùng design ở [CS1](lesson:cs-ablation-design); muốn suy deployment quality, giữ task suite và budgets phù hợp. Biết giới hạn của bảng làm kết luận chính xác hơn, đồng thời chỉ rõ dữ liệu nào cần thu tiếp để tăng độ tin cậy.
