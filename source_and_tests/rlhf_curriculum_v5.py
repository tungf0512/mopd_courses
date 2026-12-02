"""Author seven foundational RLHF lessons after the RLVR/video update.

Imports only authoring helpers. Lab files are embedded as text, never executed.
"""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections
from rlvr_curriculum_v5 import video_blocks

DATA_DIR = REPO_ROOT / 'curriculum_data/rlhf_v5'
LAB_DIR = REPO_ROOT / 'labs/rlhf_v5'
MARKER = '/* RLHF foundations · v5 · 2026-12-02 */'
GROUP = 'RLHF · Từ dữ liệu đến policy'
SOURCES = {
    'instruct': ('InstructGPT · Methods, human feedback và evaluation', 'https://arxiv.org/html/2203.02155v1'),
    'summarize': ('Learning to Summarize from Human Feedback · §3–4', 'https://arxiv.org/html/2009.01325v3'),
    'preferences': ('Deep RL from Human Preferences · feedback trên trajectory segments', 'https://arxiv.org/abs/1706.03741v4'),
    'dpo': ('DPO · §3–4 và Appendix A, assumptions của optimum', 'https://arxiv.org/html/2305.18290v3'),
    'ppo': ('PPO · clipped surrogate và protocol cập nhật', 'https://arxiv.org/abs/1707.06347'),
    'gae': ('Generalized Advantage Estimation · TD residual và λ-return', 'https://arxiv.org/abs/1506.02438'),
    'overopt': ('Scaling Laws for Reward Model Overoptimization · synthetic proxy/gold setup', 'https://arxiv.org/abs/2210.10760'),
    'cai': ('Constitutional AI · supervised revision và RLAIF, §1.2/3/4', 'https://arxiv.org/html/2212.08073v1'),
    'rlaif': ('RLAIF vs. RLHF · §2, AI labeling và direct RLAIF', 'https://arxiv.org/html/2309.00267v3'),
    'judge': ('MT-Bench/Chatbot Arena · §3–4, judge biases và agreement', 'https://arxiv.org/html/2306.05685v4'),
    'rewardbench': ('RewardBench · dataset, scoring và limitations', 'https://arxiv.org/html/2403.13787v2'),
    'limits': ('Open Problems and Fundamental Limitations of RLHF · §3–4', 'https://arxiv.org/html/2307.15217v2'),
    'ipo': ('IPO · theoretical framework for learning from preferences', 'https://arxiv.org/abs/2310.12036v2'),
    'simpo': ('SimPO · reference-free length-normalized score và target margin', 'https://arxiv.org/abs/2405.14734v3'),
    'kto': ('KTO · desirable/undesirable feedback', 'https://arxiv.org/abs/2402.01306'),
}

METADATA = {
 'hf-data': {
  'num':'HF1','short':'Preference Data & Người chấm',
  'title':'Dữ liệu RLHF: Rubric, Ranking, Bất đồng & Preference Aggregation',
  'lede':'Thiết kế feedback trước khi tối ưu nó: ai chấm, theo tiêu chí nào, và một nhãn thật sự nói được điều gì?',
  'learn':['Phân biệt demonstrations, comparisons, ties và abstentions; chosen không đồng nghĩa đúng tuyệt đối.',
           'Tính số pair từ ranking và chỉ ra dependence/weighting theo prompt.',
           'Giải thích majority cycle và khác biệt giữa agreement với validity.',
           'Thiết kế provenance, split và audit cho dữ liệu được active selection.'],
  'pre':'B4 về SFT; B6 nhập môn reward; F1 giúp đọc sampling và uncertainty.',
  'next':'HF2: likelihood reward model; HF6: AI labeling; HF7: evaluation.',
  'lab':'preference_data.py','refs':['instruct','summarize','preferences','limits'],
  'summary':['Preference là quan sát dưới một protocol, không phải nhãn chất lượng tuyệt đối.',
             'Các pair từ cùng ranking phụ thuộc; weighting và split phải phản ánh đơn vị dữ liệu.',
             'Bất đồng có thể đến từ giá trị hợp lệ, thiếu thông tin hoặc lỗi chấm; cần phân tích.'],
  'quiz':[
    quiz('Một ranking nghiêm ngặt của 4 ứng viên tạo tối đa bao nhiêu pair?',
         ['4 pair độc lập','6 pair, nhưng không phải 6 đánh giá độc lập','12 pair độc lập','1 pair'],1,'C(4,2)=6; tất cả cùng prompt/người/lượt ranking nên có dependence.'),
    quiz('Chosen trong một cặp preference có nghĩa gì?',
         ['Luôn đúng tuyệt đối','Luôn đạt chuẩn triển khai','Được chọn hơn ứng viên còn lại theo protocol; cả hai vẫn có thể sai','Có xác suất đúng bằng1'],2,'Nhãn tương đối không chứng nhận chất lượng tuyệt đối.'),
    quiz('Mỗi người có ranking nhất quán. Majority có thể tạo chu kỳ A>B>C>A không?',
         ['Có; ví dụ ba profiles trong bài tạo đúng chu kỳ đó','Không bao giờ','Chỉ nếu một người nhập sai','Chỉ khi dùng AI judge'],0,'Aggregate pairwise majority không nhất thiết có một scalar utility biểu diễn chính xác.'),
    quiz('Một người không đủ kiến thức chấm cặp nên tự động được ghi tie không?',
         ['Có, mọi thiếu thông tin là hòa','Có, để tăng agreement','Phải chọn ngẫu nhiên','Không; abstain và indifference cần phân biệt'],3,'Thiếu bằng chứng/năng lực khác với nhận định hai ứng viên ngang nhau.')],
  'studio':['Giải thích một chosen-but-wrong example và một bất đồng hợp lý theo rubric.',
            'Suy sáu pairs từ ranking4 và tính trọng số prompt khi mean theo pair hoặc theo prompt.',
            'Nộp schema/rubric, split theo họ bài và audit không bị active-selection bias.']
 },
 'hf-reward': {
  'num':'HF2','short':'Reward Model: Fit & Calibration',
  'title':'Huấn luyện Reward Model: Bradley–Terry, Loss, Identifiability & Calibration',
  'lede':'Từ một nhãn preference tới loss có gradient đúng, rồi đọc được điều accuracy và reward score chưa nói.',
  'learn':['Suy pairwise BCE và gradient theo hai scores, dùng cách tính ổn định.',
           'Tính MLE cho 8/10 preference wins và so accuracy/NLL/Brier.',
           'Phân biệt offset invariance, reward scale và calibration của pair probabilities.',
           'Thiết kế indexing, split và held-out slices cho neural reward model.'],
  'pre':'HF1; B6; B7/F3 về đạo hàm logistic.',
  'next':'HF3: reward/KL scale; HF4: frozen RM trong PPO; HF7: end-to-end evaluation.',
  'lab':'reward_model.py','refs':['summarize','instruct','rewardbench'],
  'summary':['Loss fit xác suất preference theo giả định của model, không bảo đảm mọi pair đều xếp đúng.',
             'Accuracy giống nhau vẫn có thể đi cùng calibration/NLL khác nhau.',
             'Prompt-wise offset không được xác định từ chênh lệch; scale vẫn ảnh hưởng xác suất và KL trade-off.'],
  'quiz':[
    quiz('8 lần A thắng,2 lần B thắng; mô hình xác suất chung có MLE p và margin nào?',
         ['p=1 và margin∞','p=0,5 và margin0','p=0,2 và margin−ln4','p=0,8 và margin ln4'],3,'Minimum mean BCE tại p=0,8; logit(p)=ln4.'),
    quiz('A thắng, margin d=0: gradient loss theo rA,rB?',
         ['[+0,5;−0,5]','[−0,5;+0,5]','[0;0]','[1;1]'],1,'dℓ/dd=σ(d)−1=−0,5; d=rA−rB.'),
    quiz('Biến đổi nào giữ nguyên Bradley–Terry probability với noise scale cố định?',
         ['Cộng cùng c(x) vào hai scores','Nhân scores với2 trong mọi trường hợp','Thay sigmoid bằng argmax','Đổi prompt bất kỳ'],0,'Offset tự khử; multiplicative scale thường đổi sigmoid của chênh lệch.'),
    quiz('Hai predictors p=0,8 và0,99 cùng accuracy80% trên fixture. Điều nào đúng?',
         ['Mọi metric phải bằng nhau','p=0,99 chắc chắn tốt hơn','NLL/Brier khác nhau và phát hiện overconfidence ở fixture này','Cả hai đã calibrate trên mọi distribution'],2,'Accuracy chỉ nhìn phía của threshold; probabilistic scores còn xét mức tự tin.')],
  'studio':['Giải thích reward score khác xác suất đúng và pairwise probability như thế nào.',
            'Suy BCE gradient và MLE của8 wins/2 losses, rồi tính NLL/Brier cho hai predictors.',
            'Thiết kế held-out audit tách prompt leakage, length shortcut và indexing/padding lỗi.']
 },
 'hf-objective': {
  'num':'HF3','short':'KL-Regularized RLHF',
  'title':'Objective RLHF: KL tới Reference, Nghiệm tối ưu, Support & Reward Scale',
  'lede':'Suy chính xác một objective hữu hạn để hiểu reference, β và giới hạn của công thức closed-form.',
  'learn':['Suy π* tỷ lệ q exp(r/β) và nêu điều kiện hữu hạn/support.',
           'Giải ví dụ hai completion, tách reward/KL/objective.',
           'Phân biệt actor, behavior/old policy và reference.',
           'Giải thích sampled log-ratio, sequence KL và ảnh hưởng của reward scaling.'],
  'pre':'F1/F2, B7; HF2; R3/R4 giúp nối sang surrogate.',
  'next':'HF4: token reward/GAE; S6: DPO từ optimum; Chương4: các chiều KL.',
  'lab':'kl_objective.py','refs':['dpo','instruct'],
  'summary':['Closed-form optimum thuộc bài toán distribution lý tưởng với assumptions đã nêu.',
             'Reference xác định neo; old policy xác định dữ liệu/ratio của surrogate.',
             'β có ý nghĩa cùng reward scale và protocol KL; clipping không là hard KL bound.'],
  'quiz':[
    quiz('q=[1/2,1/2], rewards=[0,ln3], β=1: optimum xác suất B?',
         ['1/2','1','3/4','1/4'],2,'Weights là1/2 và3/2, chuẩn hóa được1/4 và3/4.'),
    quiz('Nhân reward với2 và β với2 trong objective lý tưởng làm gì?',
         ['Giữ optimum vì toàn objective nhân2','Luôn đưa policy về reference','Bỏ KL hoàn toàn','Giữ Bradley–Terry probability bất biến'],0,'Joint scaling giữ argmax; không đồng nghĩa BT likelihood scale-invariant.'),
    quiz('Mẫu số ratio PPO thuộc policy nào?',
         ['Luôn reference SFT','Reward model','Policy bất kỳ được gọi là old','Behavior policy đã sinh batch'],3,'Reference và behavior có vai trò khác nhau dù khởi đầu có thể chung weights.'),
    quiz('Một sampled logπ/q âm có mâu thuẫn KL không âm không?',
         ['Có, chắc chắn là lỗi','Không; KL là kỳ vọng theo distribution đã định','Có, trừ khi β=0','Không cần xác định sampling distribution'],1,'Mỗi mẫu có thể âm; estimator/distribution/masks phải được ghi rõ.')],
  'studio':['Giải thích vai trò q, πold và πθ bằng một vòng PPO có cập nhật weights.',
            'Tự suy optimum bằng Lagrangian và tính reward/KL/J của policy[1/4,3/4].',
            'Thiết kế ablation reward scale/β và nêu giới hạn support, normalization, KL units.']
 },
 'hf-ppo': {
  'num':'HF4','short':'PPO cho LLM: Một batch đầy đủ',
  'title':'Vòng RLHF cho LLM: Rollout → KL Reward → GAE → Actor/Critic Loss',
  'lede':'Theo một batch hai action từ generation metadata tới targets và losses, với masks và thời điểm đóng băng rõ ràng.',
  'learn':['Theo dõi bốn vai trò logic và old log-probs qua một vòng cập nhật.',
           'Tính sampled KL reward, TD residual, GAE và λ-return target.',
           'Tính actor/critic loss và giải thích detach trong surrogate đã định.',
           'Phân biệt EOS, padding, truncation và các KL metrics.'],
  'pre':'R4/R10; HF2/HF3; F3 và B7.',
  'next':'FW3: trace framework; VR4/VR5: đổi estimator và protocol rollout.',
  'lab':'ppo_batch.py','refs':['instruct','ppo','gae'],
  'summary':['Reward với KL, old ratio, GAE targets và critic loss phải gắn đúng timestep.',
             'EOS do policy sinh là action; prompt/padding cần mask theo protocol.',
             'Một batch số minh họa estimator, chưa là kết quả training LLM.'],
  'quiz':[
    quiz('k=[0,2;−0,1], β=0,5, S=1 tại EOS cuối: rewards?',
         ['[0,1;0,95]','[−0,1;1,05]','[0,2;0,9]','[0;1]'],1,'−βk cho[−0,1;+0,05], cộng S ở action cuối.'),
    quiz('Ví dụ V=[0,4;0,6], γ=λ=1, terminal=0: GAE advantages?',
         ['[0,1;0,45]','[0,95;1,05]','[0,46;0,45]','[0,55;0,45]'],3,'Deltas[0,1;0,45]; cộng ngược vớiγλ=1 được[0,55;0,45].'),
    quiz('Khi actor thay weights trong nhiều minibatches, đại lượng nào giữ cố định cho surrogate ở bài?',
         ['Old selected-action log-probs và advantage targets','Current actor log-probs','Mọi logits của actor đều bất biến','Reference phải đổi theo actor mỗi bước'],0,'Current actor log-probs được tính lại; old probabilities/targets gắn với batch đã chốt.'),
    quiz('EOS thật do policy sinh có bị mask như padding không?',
         ['Có, vì không phải từ tự nhiên','Luôn bỏ khỏi reward','Không; đó là action hợp lệ ở protocol của ví dụ','Chỉ reward model mới quyết định action mask'],2,'Padding không là action; EOS do actor chọn có probability và có thể nhận terminal reward.')],
  'studio':['Vẽ từng tensor với index prefix/action cho một response có EOS và padding.',
            'Tính rewards, GAEλ=1/0,8 và hai losses của ví dụ mà không nhìn reference.',
            'Mô tả batch có truncation: nêu semantics terminal/bootstrap và những masks phải tách.']
 },
 'hf-selection': {
  'num':'HF5','short':'Best-of-N · Rejection · Online',
  'title':'Từ Reward tới Policy: Best-of-N, Rejection SFT, DPO & Vòng Feedback',
  'lede':'Phân biệt chọn output, chọn dữ liệu và cập nhật weights trước khi so sánh các phương pháp preference optimization.',
  'learn':['Tách best-of-N, rejection-SFT, PPO và standard/iterative DPO theo protocol.',
           'Phân biệt oracle existence với selected quality của scorer thực.',
           'Đọc distribution sau filtering và dữ liệu cần giữ cho provenance/accounting.',
           'Giải thích vì sao DPO margin tăng dù chosen likelihood giảm.'],
  'pre':'HF1/HF2; B4; S6 có thể đọc song song với ví dụ log-ratio.',
  'next':'VR3: recipe/checkpoint graph; HF6: AI labels; HF7: so sánh độc lập.',
  'lab':'selection_protocols.py','refs':['dpo','summarize','overopt','ipo','simpo','kto'],
  'summary':['Dùng cùng reward model không khiến selection, SFT và RL trở thành cùng thuật toán.',
             'Offline/online mô tả protocol lấy dữ liệu, không chỉ tên loss.',
             'Training margin và max proxy score chưa chứng minh generated outputs tốt hơn.'],
  'quiz':[
    quiz('Chạy best-of-N thuần tại inference làm gì với weights?',
         ['Không tự cập nhật weights','Luôn thực hiện một PPO step','Luôn fine-tune reward head','Tương đương SFT trên chosen'],0,'Nó sinh và chọn output; training cần một thao tác khác.'),
    quiz('Có đáp án đúng trong nhóm nhưng argmax reward chọn sai. Metric nào bị nhầm nếu báo chọn đúng?',
         ['Generated tokens','Task count','Pair count','Oracle existence/pass@N với selected accuracy'],3,'Scorer thực không có quyền dùng gold labels để tự biết ứng viên đúng.'),
    quiz('Sinh preference pairs mới từ actor rồi tối ưu lại bằng DPO là gì?',
         ['Không thể làm được','Iterative/online data collection với DPO loss ở từng vòng','Bắt buộc đổi loss thành PPO','Không cần chấm labels mới'],1,'Protocol dữ liệu và loss là hai trục cần ghi riêng.'),
    quiz('Policy log-probs chosen/rejected từ[−2,−4] sang[−3,−6], ref cố định: margin DPO?',
         ['Giảm vì chosen giảm','Không đổi','Tăng β dù chosen likelihood giảm','Không định nghĩa được'],2,'Chênh lệch policy log-probs tăng từ2 lên3; reference gap giữ nguyên.')],
  'studio':['Giải thích chọn một phản hồi, lọc một dataset và thay đổi policy khác nhau ở đâu.',
            'Tính cơ hội có lời giải trong4 lần thử và đối chiếu với scorer chọn sai ở fixture.',
            'Thiết kế SFT/BoN/preference-optimization comparison có bốn loại chi phí và holdout.']
 },
 'hf-ai-feedback': {
  'num':'HF6','short':'RLAIF & Constitutional AI',
  'title':'AI Feedback: RLAIF, Constitutional AI, Rubric & Kiểm định Judge',
  'lede':'Hiểu AI tham gia feedback ở đâu và giữ rõ nguồn nguyên tắc, giới hạn judge cùng nhu cầu audit độc lập.',
  'learn':['Phân biệt AI labeler, learned RM và direct AI reward trong các protocol.',
           'Mô tả hai giai đoạn supervised revision và RLAIF của Constitutional AI gốc.',
           'Tính một rubric trade-off và nhận ra quyết định giá trị nằm trong weights.',
           'Thiết kế probes cho position/style bias, untrusted candidate text và circular evaluation.'],
  'pre':'HF1/HF2/HF5; B4; A6 về judge bias là phần đọc bổ sung.',
  'next':'HF7: human/judge evaluation; MR1: distillation; VR3: pipeline nhiều giai đoạn.',
  'lab':'ai_feedback.py','refs':['cai','rlaif','judge','limits'],
  'summary':['RLAIF đổi nguồn feedback ở những bước cụ thể, không xóa quyết định giám sát của con người.',
             'Constitutional AI gốc gồm revision/SFT và preference/RL; không chỉ một prompt nguyên tắc.',
             'Agreement, ensemble và lý do dài không tự chứng nhận đúng/safety.'],
  'quiz':[
    quiz('Trong RLAIF, con người còn có thể quyết định điều gì?',
         ['Không còn quyết định nào','Chỉ hardware','Rubric/nguyên tắc, judge, dữ liệu và protocol audit','Chỉ tên model'],2,'Nguồn labels thay đổi nhưng specification/evaluation vẫn do thiết kế hệ thống định hình.'),
    quiz('Hai phần chính của Constitutional AI gốc được mô tả ở bài?',
         ['Critique/revision→SFT và AI comparisons→preference model→RL','Chỉ inference prompting','Chỉ scalar clipping','Không có supervised learning'],0,'Các bước tạo phản hồi sửa và tạo preference labels giữ vai trò khác nhau.'),
    quiz('Ví dụ rubric A=[0,9;0,2], B=[0,6;0,9]: A thắng khi helpfulness weight α thế nào?',
         ['Luôn thắng','α<0,3','α=0','α>0,7'],3,'A−B=(0,2+0,7α)−(0,9−0,3α)=α−0,7.'),
    quiz('Đảo vị trí candidates và lấy trung bình có bảo đảm judge đúng mọi tiêu chí không?',
         ['Có, đã loại mọi bias','Không; chủ yếu audit/giảm một dạng position effect, còn lỗi khác','Có nếu judge viết rationale dài','Có nếu dùng cùng judge làm train reward'],1,'Factual errors, verbosity/self-preference và shared blind spots vẫn cần audit.')],
  'studio':['Tách vai trò teacher, AI labeler và reward model trong một recipe giả định.',
            'Suy thresholdα=0,7 của ví dụ và viết quy tắc xử lý hai nguyên tắc xung đột.',
            'Thiết kế human audit có position/style probes và dữ liệu không tham gia training loop.']
 },
 'hf-evaluation': {
  'num':'HF7','short':'Đánh giá RLHF & Giới hạn',
  'title':'Đánh giá RLHF: Human Preference, RM Metrics, Judge Audit & Giới hạn',
  'lede':'Đo đúng đại lượng mục tiêu ở ba tầng dữ liệu–reward–policy, với denominators, uncertainty và trade-offs rõ ràng.',
  'learn':['Phân biệt label validity, RM generalization và end-to-end policy quality.',
           'Tính win fraction, decisive win rate, tie-half score và macro/micro.',
           'Audit judge theo candidate identity, tách consistency khỏi validity.',
           'Lập capstone có holdout, uncertainty, cost, retention và kết luận giới hạn theo evidence.'],
  'pre':'HF1–HF6; F1 về uncertainty; A6/MR9 là nền đánh giá bổ sung.',
  'next':'MR10: research project; VR6: verifiable-task evaluation và pass@k.',
  'lab':'preference_evaluation.py','refs':['rewardbench','judge','limits','overopt'],
  'summary':['Nêu population, prompt distribution và protocol trước khi báo một mean.',
             'Ties, weighting và dependence có thể đổi cách diễn giải cùng dữ liệu.',
             'Preference wins không chứng minh alignment toàn diện; cần independent quality, retention và failure analysis.'],
  'quiz':[
    quiz('60 wins,20 losses,20 ties: tie-half score?',
         ['0,6','0,7','0,75','0,8'],1,'(60+0,5×20)/100=0,7;0,6 và0,75 là hai denominators/metrics khác.'),
    quiz('Nhóm dễ81/90 wins, nhóm khó1/10: micro và macro?',
         ['0,5 và0,82','0,9 và0,1','Cả hai0,82','0,82 và0,5'],3,'Micro=82/100; macro=(0,9+0,1)/2.'),
    quiz('Judge nhất quán sau đảo A/B đã chứng minh factual validity chưa?',
         ['Chưa; judge có thể luôn chọn một style sai nhưng nhất quán','Rồi, consistency là accuracy','Rồi, nếu labels nhiều','Chỉ cần chung training reward'],0,'Order consistency đo một thuộc tính; cần evidence độc lập về nội dung/tiêu chí.'),
    quiz('Nhiều pairs cùng prompt/ranking nên được xử lý thế nào khi đánh giá uncertainty?',
         ['Coi mọi pair hoàn toàn độc lập','Xóa prompt IDs','Giữ cấu trúc theo prompt/họ bài/người chấm phù hợp với estimand','Chỉ báo best seed'],2,'Resampling hoặc mô hình uncertainty cần phản ánh dependence; training-seed variance là tầng khác.')],
  'studio':['Giải thích ba tầng đánh giá bằng ví dụ RM tốt trên held-out pairs nhưng bị policy khai thác.',
            'Tính ba win metrics và hai cách weighting; audit AB/BA sau mapping danh tính.',
            'Nộp capstone với estimand, holdout, labels/ties/abstain, uncertainty, cost và failure cases.']
 }
}


def new_lessons():
    sections = {}
    for filename in ['data_reward_objective.md','policy_selection.md','feedback_evaluation.md']:
        part = read_sections(filename, directory=DATA_DIR)
        if set(sections).intersection(part):
            raise ValueError('Duplicate RLHF prose section')
        sections.update(part)
    if set(sections) != set(METADATA):
        raise ValueError('RLHF prose and metadata IDs differ')
    output = []
    for lesson_id, metadata in METADATA.items():
        blocks = [{'t':'meaning','why':metadata['lede'],'learn':metadata['learn'],
                   'pre':metadata['pre'],'next':metadata['next']}, *deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t':'code','title':metadata['num']+' · Lab CPU trên dữ liệu tổng hợp',
             'lang':'Python · standard library',
             'prompt':'<p>Tính ví dụ bằng tay và giải thích giả định trước khi mở reference. Đổi một điều kiện rồi nêu metric hoặc kết luận nào thay đổi.</p>',
             'solution':(LAB_DIR / metadata['lab']).read_text(encoding='utf-8'),
             'explain':'Phép tính giảng dạy trên fixture; không phải kết quả model training hay human study. Lab chưa được thực thi trong lần cập nhật này.'},
            {'t':'summary','items':metadata['summary']},
            {'t':'reflist','title':'Nguồn gốc, protocol và giới hạn',
             'items':[{'t':SOURCES[key][0],'u':SOURCES[key][1]} for key in metadata['refs']]},
            {'t':'quiz','qs':metadata['quiz']}])
        output.append({key:metadata[key] for key in ['num','short','title','lede']} |
                      {'id':lesson_id,'group':GROUP,'studioPrompts':metadata['studio'],'blocks':blocks})
    return output


def curriculum_data():
    videos = json.loads((REPO_ROOT / 'curriculum_data/rlvr_v5/nathan_lambert_videos.json').read_text(encoding='utf-8'))
    mapping = json.loads((DATA_DIR / 'video_mapping.json').read_text(encoding='utf-8'))
    expansions = {lesson_id:video_blocks(entries, videos['videos']) for lesson_id, entries in mapping.items()}
    links = '[HF1](lesson:hf-data) → [HF2](lesson:hf-reward) → [HF3](lesson:hf-objective) → [HF4](lesson:hf-ppo) → [HF5](lesson:hf-selection) → [HF6](lesson:hf-ai-feedback) → [HF7](lesson:hf-evaluation)'
    expansions['foundations'] = [{'t':'h3','x':'Nhánh nền tảng RLHF'},
        {'t':'p','x':inline('Để nối human feedback thành một protocol có thể kiểm tra, học theo '+links+'. Nhánh này bổ sung thiết kế dữ liệu, reward modeling, objective, token pipeline, selection/optimization, AI feedback và evaluation; đọc R3/R4/R10 trước khi làm HF4.')}]
    expansions['roadmap'] = [{'t':'p','x':inline('Nhánh RLHF đầy đủ theo bước: '+links+'. S6 giữ vai trò bài DPO chuyên sâu; A4 nói về process credit, còn VR1–VR6 xử lý reward kiểm chứng được.')}]
    expansions['b-reward'] = [{'t':'p','x':inline('Đọc tiếp [HF1](lesson:hf-data) về dữ liệu/người chấm và [HF2](lesson:hf-reward) để suy gradient, identifiability và calibration. Các nguồn feedback và độ hạt outcome/process là hai trục: human, AI hoặc checker đều có thể chấm ở một số mức hạt khác nhau.')}]
    expansions['sys-dpo'] = [{'t':'p','x':inline('[HF3](lesson:hf-objective) nêu assumptions của closed-form optimum; [HF5](lesson:hf-selection) tách DPO loss khỏi protocol offline/iterative và best-of-N. Nghiệm distribution lý tưởng không bảo đảm neural DPO trên dữ liệu hữu hạn khôi phục một reward/policy hoàn hảo.')},
        {'t':'reflist','title':'Nguồn gốc các biến thể được nhắc trong S6',
         'items':[{'t':SOURCES[key][0],'u':SOURCES[key][1]} for key in ['ipo','simpo','kto']]}]
    expansions['rl-ppo'] = [{'t':'p','x':inline('Để theo toàn bộ reward/GAE/value targets trên cùng một batch LLM, xem [HF4](lesson:hf-ppo). Dùng [HF3](lesson:hf-objective) để tách KL tới reference khỏi ratio và approximate KL với behavior policy.')}]
    expansions['kl'] = [{'t':'p','x':inline('[HF3](lesson:hf-objective) có dẫn xuất objective RLHF, support constraints và ví dụ reward scale/β. KL cần gắn với distribution, đơn vị/reduction và vai trò reference/behavior cụ thể.')}]
    expansions['g6-eval'] = [{'t':'p','x':inline('Với preference evaluation, xem [HF7](lesson:hf-evaluation): quy định tie/abstain, population, denominator và audit AB/BA theo danh tính. Dùng cùng model trong một phép đo phụ không tự vô hiệu mọi kết quả, nhưng không dùng training scorer làm bằng chứng chất lượng duy nhất.')}]
    expansions['resources'] = [{'t':'h3','x':'Lộ trình thực hành nền tảng RLHF'},
        {'t':'p','x':inline(links+'. Mỗi bài có phép tính, lab trên fixture, quiz và nhiệm vụ chuyển giao; code là reference giảng dạy, không phải kết quả đã huấn luyện LLM.')}]
    corrections = json.loads((DATA_DIR / 'related_corrections.json').read_text(encoding='utf-8'))
    return {'new_lessons':new_lessons(),'expansions':expansions,'corrections':corrections,
            'source_read_date':'2026-12-02','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Pure authoring export; never launches the browser, labs or test suite."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {lesson['id'] for lesson in output}.intersection(METADATA):
        raise ValueError('RLHF lessons already registered')
    insertion = next(i for i,l in enumerate(output) if l['id']=='grpo')
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {lesson['id']:lesson for lesson in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key] != change['old']:
            raise ValueError('Stale RLHF correction: '+change['lesson_id'])
        target[key] = deepcopy(change['new'])
    for lesson_id, blocks in data['expansions'].items():
        lesson = lookup[lesson_id]
        index = next((i for i,b in enumerate(lesson['blocks']) if b['t']=='quiz'),len(lesson['blocks']))
        lesson['blocks'][index:index] = deepcopy(blocks)
    for lesson in output:
        number = 0
        for block in lesson.get('blocks', []):
            if block['t']=='h3':
                number += 1
                block.setdefault('idx',lesson['num']+'.'+str(number))
    return output


def rlhf_html(text):
    if MARKER in text:
        return text
    payload = json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script = MARKER+'\nconst RLHF_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=RLHF_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate RLHF lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='grpo');
  if(insertion<0)throw new Error('Missing GRPO insertion anchor');
  LESSONS.splice(insertion,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('RLHF correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale RLHF correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('RLHF expansion references missing lesson: '+id);
    let index=lesson.blocks.findIndex(b=>b.t==='quiz');
    if(index<0)index=lesson.blocks.length;
    lesson.blocks.splice(index,0,...blocks);
  }
  for(const lesson of LESSONS){
    let number=0;
    for(const block of lesson.blocks||[])if(block.t==='h3'){
      ++number;
      if(!Object.prototype.hasOwnProperty.call(block,'idx'))block.idx=lesson.num+'.'+number;
    }
  }
}

"""
    if text.count(ANCHOR)!=1:
        raise ValueError('Missing final registration anchor for RLHF foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
