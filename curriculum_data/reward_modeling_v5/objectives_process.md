# rm-multiobjective
## Một scalar reward đang gộp những tiêu chí nào?

Một phản hồi có thể hữu ích nhưng sai, chính xác nhưng khó đọc, hoặc tuân thủ yêu cầu nhưng vi phạm một ràng buộc. Overall preference buộc người chấm tổng hợp các yếu tố đó; scalar reward học từ nhãn tổng không tự cho biết mỗi yếu tố đóng góp bao nhiêu. [HF1](lesson:hf-data) đã nói rubric/người dùng; bài này tách vector tiêu chí, scalarization và khác biệt giữa người chấm.

Gọi r(x,y) là vector gồm các scores theo criteria đã định. Một rule đơn giản lấy Rw(x,y)=Σwj rj(x,y), với wj≥0. Các weights là một lựa chọn trade-off cùng units, không tự là tầm quan trọng khách quan của giá trị con người. Nếu heads chỉ học từ tổng thể pair labels, gọi một hidden coordinate là “truthfulness” chưa nhận dạng được semantic meaning ấy; cần supervision hoặc bằng chứng riêng.

$$R_w(x,y)=\sum_{j=1}^J w_j r_j(x,y)$$

Multi-objective modeling là một cách giữ cấu trúc feedback trước khi gộp. ArmoRM là ví dụ nghiên cứu dùng rating heads theo criteria rồi học prompt-conditioned gating từ preferences. Nó minh họa một thiết kế cụ thể, không chứng minh mọi rubric head đúng nghĩa, mọi aggregation hợp lý hoặc mọi dataset cần cùng architecture. Bài này dùng finite vectors tự xây để học toán trade-off, không tái hiện benchmark của paper.

## Tính điểm Pareto và ngưỡng đổi lựa chọn

Giả sử hai criteria đều càng cao càng tốt, units được cố định: A=[0,9;0,4], B=[0,6;0,9], C=[0,4;0,3]. A và B đều tốt hơn C ở cả hai coordinates, nên C bị Pareto dominated. A và B không dominate nhau: chọn A hay B cần trade-off. Với weights [0,8;0,2], scores A=0,8 và B=0,66; với [0,2;0,8], scores A=0,5 và B=0,84.

Viết helpfulness weight w, criterion thứ hai weight 1−w. Hiệu RA−RB=−0,5+0,8w; A thắng khi w>0,625, B thắng khi w<0,625. Tại ngưỡng đó hai outputs tie theo rule này, không có nghĩa chúng giống nhau trên từng tiêu chí. Một scalar score che trade-off, nên report vector/slices cùng aggregate có thể giải thích vì sao lựa chọn đổi.

Pareto dominance giữ ý nghĩa dưới positive coordinate scalings, nhưng weighted argmax với weights giữ nguyên thì không. Không nên suy rằng Pareto frontier tự quyết định policy duy nhất hoặc mọi point Pareto đều đạt được bằng fixed weighted sum trong một feasible set không convex. Người học chỉ cần nhớ frontier loại được một số lựa chọn bị thống trị; phần trade-off còn lại cần mục tiêu và protocol rõ.

## Units và gauge của từng head

Nhân criterion thứ hai với 10 mà vẫn giữ weights [0,8;0,2] cho A=1,52, B=2,28: thứ tự đảo dù thông tin ranking của từng criterion không đổi. Để giữ scalar y như cũ, giảm weight của head đã scale 10 lần xuống 1/10, tức weights chưa chuẩn hóa [0,8;0,02]. Renormalize toàn weights chỉ nhân toàn score với một hằng dương; ranking giữ nhưng probability/KL scale cần xét tiếp.

Nếu mỗi head chỉ học comparisons, offset c_j(x) không nhận dạng. Với weights chỉ phụ thuộc prompt và giống nhau cho mọi candidate của prompt ấy, tổng offset là common constant nên khử trong pair differences. Nếu tự thiết kế weights phụ thuộc cả candidate y, offsets có thể không khử; phải neo gauges và suy lại score contract. Gating của ArmoRM trong nguồn được đọc dùng prompt features; không gán candidate-conditioned variant này cho recipe của authors.

## Missing labels và nhiều người không tạo một người trung bình

Dataset có thể có correctness labels cho một số records, style labels cho records khác. Multi-head loss cần validity mask theo criterion: mean riêng từng head hay mean mọi observed cells cho weights khác nhau. Missing không được đổi thành score 0. Ví dụ một head có 100 nhãn và head khác có 10; mean mọi cells ưu tiên head đầu theo count, còn equal-head mean là một objective khác. Missingness còn có thể phụ thuộc task/quality nên không tự là random.

Một nửa người có P(A≻B)=0,9, nửa còn lại 0,1 cho pooled rate 0,5. Overall RM có thể fit gap 0 nhưng đó không có nghĩa mỗi người thấy hai responses ngang nhau. Metadata hợp lệ về context, task hoặc user goal có thể hỗ trợ conditional model; không suy demographic categories tự quyết định preference của mọi cá nhân. [RM3](lesson:rm-uncertainty) phân biệt model uncertainty với structured disagreement.

Mixture of predicted probabilities cũng không tự bằng probability từ mean reward: sigmoid nonlinear. Pooled accuracy cao có thể che minority slice, và personalized scorer vẫn có coverage/privacy/evaluation limitations. Nếu task yêu cầu một ràng buộc chung, không để một preference mixture âm thầm biến nó thành trade-off tùy người. Nêu rõ đối tượng phục vụ, rubric và quyền lựa chọn thay vì gọi mọi majority fit là một giá trị chân lý duy nhất.

## Ràng buộc khác phạt mềm

Muốn maximize helpfulness với safety cost không vượt b, có thể viết constrained objective theo expected cost. Lagrangian R−λ(C−b) là một liên hệ tối ưu dưới conditions phù hợp; chọn λ tùy ý không bảo đảm constraint sau mỗi neural step. Một learned safety score cũng chưa là calibrated violation probability. Cần labels/measurement riêng để diễn giải b và audit constraint thực.

Nếu dùng threshold trên raw RM safety head, gauge/scale/coverage của threshold phải có nghĩa. Shifting head giữ pair ranking nhưng đổi số records vượt một fixed absolute threshold. Đây là lý do relative preference supervision không tự đủ cho quyết định pass/fail tuyệt đối. Pair ranking và binary rubric của KTO ở KT1 cũng có khác biệt tương tự.

## Artifact và đánh giá

Lab tính Pareto dominance, ngưỡng w, unit-rescaling counterexample, missing-head denominators và một mixture-label fixture. Không fit multi-head network hoặc quyết định một bộ weights “đúng” cho người dùng thật. Artifact cần ghi criteria/units/labels, head masks, scales/anchors, weights/gating inputs, target users và các constraints đã đo. Báo vector metrics/nhóm quan trọng, aggregate cùng preference protocol và sensitivity khi đổi weights; aggregate reward tăng chưa chứng minh mọi mục tiêu cùng cải thiện.

# rm-process
## Nguồn feedback và độ hạt supervision là hai trục

[A4](lesson:g6-credit) đã phân biệt sequence/token/process credit assignment, VR2 có verifier contract và VR4 có estimators. Bài này tập trung vào target của learned scorer: preference giữa hai responses, outcome đúng/sai, local step validity và expected future success không là cùng nhãn. Chọn head/loss trước khi định nghĩa target sẽ dễ tạo một con số khó diễn giải.

Một outcome-supervised correctness model có thể học BCE cho label final answer đúng hay sai từ checker hoặc người. Một preference RM có thể học Bradley–Terry từ comparisons về tổng chất lượng. Cả hai có thể trả một scalar cuối response nhưng scalar có semantics khác nhau. Từ “ORM” cần ghi nghĩa theo bài/source: không mặc định mọi sequence-level preference reward đều là calibrated correctness probability.

## Step label ở prefix nào, biết thông tin gì?

Process supervision cung cấp nhãn tại step boundaries, chẳng hạn positive/negative/neutral theo rubric. Một causal PRM đọc prefix tới step hiện tại rồi dự đoán nhãn của step đó; nó có thể dùng một forward trên toàn chuỗi khi causal mask bảo đảm không nhìn future tokens. Bidirectional scorer xem cả solution là một information contract khác, không thể tùy ý dùng cùng output như prefix-only value ở search online.

Ghi parser chia steps, vị trí boundary, nhãn nào được mask, và policy với neutral/abstain. Missing labels sau một lỗi không đồng nghĩa mọi steps sau đều sai. Trong Let’s Verify Step by Step, một lựa chọn collection là chấm tới lỗi đầu; đó là selection protocol của labels. Nếu tự sinh synthetic process labels bằng một model khác, label accuracy/proposal và cost còn thuộc data contract, không phải human supervision chỉ vì cùng schema.

## Local validity khác future return

Gọi Ct là event bước t hợp lệ, F là event cuối cùng thành công. PRM dự đoán local validity theo prefix không tự là Vπ(prefix)=Pπ(F|prefix) của critic với binary terminal return. Cùng prefix đúng có thể được một continuation policy hoàn thành đúng với probability 0,9 và policy khác với 0,2. Value thay theo continuation policy; tính đúng của phép biến đổi đã viết không đổi chỉ vì sampler khác.

Một final answer đúng cũng có thể đến từ reasoning sai nhưng tình cờ trùng đáp án; ngược lại một bước đúng chưa bảo đảm đủ khả năng hoàn thành task. Checker outcome, step validity và usefulness-for-solving là ba criteria có thể bất đồng. Khi train critic từ returns, targets gồm distribution của futures; khi train PRM từ human step labels, targets gồm rubric và labeling protocol. Không đổi tên một score thành advantage rồi coi đã có credit assignment đúng.

## Product cần xác suất có điều kiện nào?

Để viết probability mọi bước hợp lệ, chain rule cho P(C1,…,CT)=Πt P(Ct|C1,…,C_t−1). Nếu step predictors thật sự estimate đúng các conditional events với information tương ứng, product có ý nghĩa đó; không cần giả độc lập thêm trong chain rule. Nhưng nhân các arbitrary marginal scores hoặc labels được calibrate trên một selection khác không tự cho calibrated probability cả solution đúng.

$$P\left(\bigcap_{t=1}^T C_t\right)=\prod_{t=1}^T P\left(C_t\mid\bigcap_{j<t}C_j\right)$$

Ví dụ hai events có cùng marginal probability 0,9 trên một universe chung. Nếu lỗi hoàn toàn trùng nhau, probability cả hai đúng là 0,9; nếu hai vùng lỗi 0,1 tách rời nhau, probability cả hai đúng là 0,8. Product 0,81 tương ứng một dependence structure khác, không được xác định chỉ từ hai marginals. Tổng quát, các marginals cho bounds max(0,Σpt−(T−1)) tới min pt; bounds này cũng không được áp như guarantee cho uncalibrated PRM scores.

## Reduction là một phần của scorer

Product, minimum và mean step scores chọn các behaviors khác nhau. Với A=[0,99;0,51], B=[0,70;0,70], mean thích A (0,75>0,70), minimum thích B (0,70>0,51), product lại hơi thích A (0,5049>0,49). Chưa biết outputs nào thật tốt hơn nếu chưa có task labels và probability contract. Không chọn reduction chỉ vì nó tạo ranking đẹp trên một example.

Product còn có tác động theo số steps: ba scores 0,9 cho product 0,729, thấp hơn một score 0,8. Điều đó có thể phù hợp nếu thật sự đo all-events-success với conditionals đúng, hoặc là length artifact nếu rubric/segmentation chưa nhất quán. Dùng sum log probabilities tránh underflow nhưng giữ nguyên product ranking; chia mean log score đổi tiêu chí. Neutral→positive hay neutral→negative cũng đổi scorer cần ghi.

Let’s Verify Step by Step đánh giá product/minimum cùng hai cách xử lý neutral trong setting cụ thể; không suy universal winner cho mọi task. Source phân biệt ORM final-token scoring và PRM step supervision. Bài này bổ sung probability/aggregation derivations, không claim repo đã tái hiện experiments hoặc PRM robust trước mọi optimization pressure.

## Dense reward chưa tự giữ terminal objective

Cộng positive step scores mỗi bước có thể thưởng output dài hoặc chia một bước thành nhiều bước, khác terminal success objective ban đầu. Nếu muốn policy invariance qua reward shaping, phải kiểm conditions của potential-based construction và boundary terms như R13, thay vì gọi mọi dense reward là shaping tương đương. Step rewards cũng có thể bị policy khai thác như terminal RM; cần stress theo budget ở RM4.

Lab tính reductions, marginal intersection bounds, continuation-policy values và ảnh hưởng số steps bằng finite arithmetic. Artifact là target/data/information contract: label event, allowed context, boundaries, missing/neutral handling, loss mask, step-to-solution reduction và vai trò khi inference/RL. Đánh giá ở cả label-level và selected-solution/task-level với cùng generator budget; step accuracy cao chưa tự bảo đảm giải bài tốt hơn.
