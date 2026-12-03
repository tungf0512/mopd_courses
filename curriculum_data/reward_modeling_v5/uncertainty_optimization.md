# rm-uncertainty
## Prediction, calibration và uncertainty trả lời khác câu hỏi

[HF2](lesson:hf-reward) đã cho hai predictors cùng accuracy nhưng NLL/Brier khác nhau. Bài này đi tiếp: một model tự tin có đáng tin trên nhóm/task mới không, ensemble đang bất đồng về đại lượng nào và nên query người chấm ở đâu? Không có một scalar confidence tự thay được audit theo distribution mục tiêu.

Với binary preference, calibration lý tưởng trên distribution đã định nói E[z|p]=p. Model báo p=0,8 thì trong các observations tương ứng, frequency A thắng là 0,8. Đây là property của tập dự đoán/labels dưới protocol, không chứng minh từng response đúng 80% hoặc từng người có cùng utility. NLL/Brier là proper scores cho probabilistic prediction trong setting của chúng; finite test data và misspecification vẫn có giới hạn.

## Calibration tổng thể có thể che lệch theo nhóm

Giả sử mọi pair được dự đoán p=0,8. Một nửa records thuộc nhóm G1 có A luôn thắng; nửa còn lại G2 có win rate 0,6. Tổng thể frequency đúng 0,8 nên predictor có calibration theo giá trị p trên hỗn hợp này, nhưng sai confidence ở từng nhóm. Cần phân biệt marginal calibration với group-conditional calibration và ghi đủ sample counts. ECE còn phụ thuộc bins và sample size; không dùng một ECE nhỏ làm chứng nhận mọi slice.

Một global temperature T>0 cho pT=σ(d/T) giữ dấu d, nên giữ pair ordering/strict accuracy nếu scores không thay và tie convention giữ nguyên. Ví dụ d=ln9 cho p=0,9; chọn T=ln9/ln4≈1,585 đưa p về 0,8. T phải fit trên calibration split và báo cáo cuối trên data khác. Nó không sửa ranking sai, thiếu coverage hoặc mọi group bias bằng một tham số.

Nếu sau calibration lấy r/T đưa vào RL thay raw r, reward scale và reward/KL trade-off cũng đổi. Calibration layer chỉ dùng để báo xác suất khác với thay score thực dùng cho optimization. Ghi cả hai routes; [HF3](lesson:hf-objective) nêu joint scaling với β. Đừng tự động suy một temperature tốt cho labels làm policy generation tốt hơn.

## Ensemble phải so cùng event và cùng gauge

Cho M reward models, mỗi model dự đoán pm=σ(rm(A)−rm(B)) cho cùng canonical A/B. Một probability-mixture ensemble đặt p̄=Σpm/M. Nó khác sigmoid của mean margins nói chung: margins [4;0] cho mean probabilities khoảng 0,7410, còn sigmoid(mean margin)=σ(2)≈0,8808. Hai aggregations có thể dùng cho mục đích khác; cần gọi đúng, không đổi qua lại trong train/eval.

Raw score spread có vấn đề offset: models cho [rA;rB]=[2;1] và [102;101] hoàn toàn đồng ý về pair probability σ(1). Standard deviation của rA lớn nhưng đó không là bất đồng về preference của cặp này. Center/align scores theo một anchor contract khi cần aggregate absolute rewards; dùng invariant margins hoặc probabilities khi hỏi về comparison disagreement. Scale giữa models cũng cần kiểm, vì cùng ranking chưa có cùng confidence.

## Phân rã entropy có giới hạn giải thích

Đặt H(p)=−plogp−(1−p)log(1−p). Predictive entropy H(p̄) đo uncertainty của label trong mixture; mean member entropy ΣH(pm)/M đo label uncertainty trung bình khi biết member. Hiệu I=H(p̄)−ΣH(pm)/M không âm theo concavity, và bằng mutual information giữa member index và binary label dưới mixture model đã khai báo.

$$I=H(\bar p)-\frac1M\sum_{m=1}^M H(p_m),\qquad \bar p=\frac1M\sum_{m=1}^M p_m$$

Hai members cùng p=0,5 cho predictive entropy ln2, mean entropy ln2, I=0. Members [0,9;0,1] vẫn cho p̄=0,5 nhưng mean entropy khoảng 0,3251 và I≈0,3681. Ví dụ đầu là ambiguous label trong models đang xét; ví dụ sau là disagreement giữa members. Predictive entropy đơn độc không phân biệt hai cases.

Thường người ta liên hệ member disagreement với epistemic uncertainty và conditional label variation với aleatoric uncertainty. Đó là cách đọc dựa trên model ensemble; các random-seed networks không mặc định là iid exact posterior samples. Tất cả có thể cùng thiếu một feature, cùng sai tự tin hoặc học cùng shortcut nên I=0 vẫn không bảo đảm đúng. Bất đồng người dùng hợp lệ cũng khác annotation mistakes; không cố loại nó bằng cách ép mọi confidence lên 1.

## Active learning khác lấy mẫu để báo cáo

Query cặp có ensemble disagreement cao có thể giúp học, nhưng maximum entropy không tự là maximum expected information gain ngoài model. Một cặp khó do rubric mơ hồ có thể tốn nhãn mà ít giải quyết uncertainty hữu ích. Christiano và cộng sự dùng disagreement acquisition trong preference RL, đồng thời báo rằng nó có thể gây hại ở một số tasks; đây là công cụ cần đánh giá, không là bảo đảm tiết kiệm labels.

Giữ một audit stream theo target distribution, tách khỏi acquisition pool. Nếu ước lượng target risk từ records được chọn có known positive inclusion probability, có thể xây importance weighting với assumptions đúng; deterministic top-k bỏ hẳn vùng khác không được sửa chỉ bằng chia epsilon. Record generator, prompt/user groups, acquisition rule, model version và costs như HF1/R14 đã nêu. Bootstrap/split phải giữ clusters từ cùng prompt/ranking/user theo estimand.

## Từ confidence tới quyết định cần đánh giá riêng

Một rule chỉ tự chọn answer khi confidence vượt ngưỡng có hai trục: coverage là tỷ lệ được quyết định, risk là lỗi trong phần ấy. Giảm coverage không tự bảo đảm risk giảm nếu confidence bị sai. Ví dụ confidence [0,99;0,95;0,60;0,55], correctness [0;1;1;1]: lấy top confidence duy nhất cho risk 1, trong khi lấy cả bốn cho risk 1/4. Threshold phải chọn trên validation rồi đo holdout, không chọn lại theo test.

Lab tính temperature mapping, mixture/entropy decomposition, gauge counterexample và risk/coverage trên fixtures. Không train ensemble hoặc đo uncertainty thực. Artifact là calibration report có label event, split, groups, bins/counts, probability aggregation, acquisition/audit separation và abstention/coverage contract. [RM4](lesson:rm-overoptimization) dùng tiếp chúng khi scorer bị optimization pressure đẩy ra ngoài distribution cũ.

# rm-overoptimization
## Scorer dự đoán cặp tốt chưa đủ để chọn thật tốt

[B6](lesson:b-reward) đã giới thiệu reward hacking, còn [HF5](lesson:hf-selection) phân biệt best-of-N với policy training. Bài này dựng một finite counterexample để tính optimization pressure khuếch đại lỗi hiếm ra sao. Mục đích không phải chứng minh mọi tăng compute đều hại, mà hiểu vì sao held-out pair accuracy không thay được đánh giá downstream ở mức tối ưu thực dùng.

Gọi u(y) là target utility trong một toy universe và r̂(y) là proxy. Best-of-N lấy N iid candidates từ generator q, rồi chọn argmax proxy với tie rule rõ. Ngay cả generator giữ nguyên, distribution của selected outputs đã đổi. Pair holdout từ q đánh giá một nhiệm vụ prediction; selected-output quality đánh giá decision rule sau search. RL còn thay generator, nên thêm một lớp shift.

## Một lỗi hiếm thành lựa chọn thường gặp

Cho q sinh good response A với probability 0,99 và exploit B với probability 0,01. Target utilities u(A)=1,u(B)=0; proxy scores r̂(A)=1,r̂(B)=2. Dưới generator ban đầu, proxy mean-squared error là 0,99·0²+0,01·2²=0,04. Dù lỗi chỉ tập trung ở một phần nhỏ mass, argmax luôn chọn B nếu thấy ít nhất một B.

Vì candidates iid, probability không thấy B trong N lần là 0,99^N. Expected selected target utility bằng 0,99^N, còn expected selected proxy bằng 2−0,99^N. Với N=1, hai means là 0,99 và 1,01; với N=2 là 0,9801 và 1,0199. Với N=100, target còn khoảng 0,3660 trong khi proxy lên khoảng 1,6340. Đây là arithmetic của một scorer cố định, không phải kết quả benchmark hoặc neural run.

$$\Pr(B\text{ được chọn})=1-(1-\varepsilon)^N,\qquad \mathbb E[u(y_{\rm selected})]=(1-\varepsilon)^N\quad(\varepsilon=0{,}01)$$

Nếu đổi scorer để B được chấm thấp đúng nghĩa, tăng N có thể có lợi ở các universes khác. Counterexample chỉ cho thấy average small error theo q chưa đủ kiểm soát lỗi tại extreme selected tail. “Winner's curse” ở đây gắn selection với positive proxy errors; không nên gọi mọi mismatch một causal proof rằng model cố ý đánh lừa người chấm.

## Bảo đảm hữu ích cần mạnh tới đâu?

Trên một fixed candidate set, giả sử có uniform error bound |r̂(y)−u(y)|≤δ cho mọi candidate. Gọi y* tối đa u và ŷ tối đa r̂. Ta có u(y*)−u(ŷ)≤2δ: chèn r̂ ở hai đầu, hạng r̂(y*)−r̂(ŷ) không dương. Đây là bound decision regret trên chính set ấy, không gồm việc generator chưa sinh được lời giải tốt.

$$u(y^*)-u(\hat y)\le [u(y^*)-\hat r(y^*)]+[\hat r(\hat y)-u(\hat y)]\le 2\delta$$

RM validation MSE hay accuracy không tự chứng minh bound uniform này trên unseen candidates. Nếu chỉ biết bad-region mass dưới q là ε, ta tính được xác suất search gặp region là 1−(1−ε)^N với iid draws; điều đó chưa nói exact utility loss nếu chưa biết errors/magnitudes và selector. Khi candidates phụ thuộc, q đổi hoặc beam/search có adaptive proposal, công thức iid cần thay lại.

## Stress evaluation phải đi theo mức tối ưu

Một protocol hợp lý đo các N/compute budgets đã định trước, dùng cùng candidate pools khi so scorers nếu phù hợp, rồi chấm selected outputs bằng human/checker/evaluator độc lập với training proxy. Báo cả pass@N để thấy generator có tạo lời giải tốt không và selected correctness để thấy scorer có chọn được không. Pass@N cao nhưng top-1 thấp chỉ ra selection bottleneck; không nên gộp hai metrics thành một “reasoning score”.

Theo policy checkpoints, giữ prompt distribution/decoding rõ, đo task utility và retention/safety ngoài proxy, cùng realized tokens, N, RM forwards và labeling cost. Nếu tune checkpoint hoặc N trên test feedback, bộ test đã tham gia lựa chọn; cần final holdout khác hoặc protocol adaptive evaluation có cơ sở. Pair accuracy nên thêm slices theo generator, length, high-score tails và adversarial formats, nhưng các slices vẫn chưa thay end-to-end audit.

## KL, ensembles và pessimism là lựa chọn có điều kiện

KL penalty đặt giá cho drift tới reference, không là hard quality bound. Ensemble mean có thể giảm một số errors nếu members khác nhau phù hợp; shared blind spots vẫn qua được. Lower-confidence score kiểu mean−λ·std cần scores/gauge/scale thống nhất và uncertainty đáng tin. Nếu confidence intervals không có coverage được bảo đảm, gọi score ấy là heuristic pessimism, không gọi nó là guaranteed lower bound của utility.

Một counterexample dễ thấy là mọi members đều cho B=2,A=1: std bằng 0 nên mean−λstd vẫn chọn exploit với mọi λ. Thêm models cùng một sai lệch không tạo độc lập hoặc kiến thức mới. Query labels trên high-reward failures và update scorer có thể giúp, nhưng cũng thay data distribution/cost; ghi phiên bản RM đã chấm từng rollout và tách independent audit khỏi vòng sửa lỗi.

## Đọc nghiên cứu và hoàn tất hợp đồng sử dụng

Gao và cộng sự nghiên cứu overoptimization bằng một gold reward model tổng hợp và proxy model, so cả RL và best-of-N. Gold đó là công cụ tạo/đo labels trong nghiên cứu, không là oracle human utility hoàn hảo. Bài này dùng finite toy khác để giảng selection; không chuyển các fitted scaling laws hay ngưỡng tối ưu của paper thành luật mọi deployment.

Lab chỉ tính rare-error amplification, selected means, uniform-error regret và common-mode ensemble failure. Artifact là scorer stress plan: target universe, generator/version, candidate budget, tie handling, independent labels, confidence/uncertainty, utility/cost/retention metrics và stopping rule. Một RM tốt để phân loại cặp chưa được chứng nhận tốt cho mọi search budget; cần đánh giá decision rule ở mức pressure dự kiến dùng.
