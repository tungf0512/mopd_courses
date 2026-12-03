"""Reward-modeling foundations; authoring imports embed labs as text only."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/reward_modeling_v5'
LAB_DIR = REPO_ROOT / 'labs/reward_modeling_v5'
MARKER = '/* Reward Modeling foundations · v5 · 2026-12-03 */'
GROUP = 'Reward Modeling · Từ nhãn tới scorer'
SOURCES = {
    'instruct': ('Ouyang et al. · InstructGPT §3.5, scalar RM, grouped comparisons và normalization', 'https://arxiv.org/html/2203.02155v1'),
    'preferences': ('Christiano et al. · §2.2, segment feedback, ties, ensembles và acquisition limits', 'https://arxiv.org/html/1706.03741v4'),
    'pl': ('Nguyen & Zhang · PL likelihood và pair marginals, Eq.1–2', 'https://ojs.aaai.org/index.php/AAAI/article/download/26114/25886'),
    'ties': ('Newman · §6, Davidson tie likelihood với convention 2ν', 'https://www.jmlr.org/papers/volume24/22-1086/22-1086.pdf'),
    'calibration': ('Guo et al. · calibration metrics và temperature scaling §2/4.2', 'https://arxiv.org/html/1706.04599v2'),
    'ensemble': ('Lakshminarayanan et al. · proper scores và probability-mixture ensembles §2', 'https://arxiv.org/html/1612.01474v3'),
    'overopt': ('Gao et al. · synthetic gold/proxy setup, RL/BoN và limitations', 'https://arxiv.org/html/2210.10760v1'),
    'multi': ('Wang et al. · ArmoRM §3.1–3.2, rating heads và prompt-conditioned scalarization', 'https://arxiv.org/html/2406.12845v1'),
    'process': ('Lightman et al. · §2.5–2.6, Appendix E–F: ORM/PRM targets và reductions', 'https://arxiv.org/html/2305.20050v1'),
    'trl': ('TRL pinned RewardTrainer · data contract, logits, margin và pair-sum centering', 'https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/reward_trainer.py'),
}

METADATA = {
    'rm-scorer': {
        'num': 'RM1', 'short': 'Scalar Head & Score Contract',
        'title': 'Reward Model từ Input tới Scalar: Head, Pooling, Gradient & Centering',
        'lede': 'Nối Bradley–Terry với hidden states, masks, head gradients và conventions của source đã ghim.',
        'learn': ['Phân biệt unbounded scalar head với sigmoid trên pair gap.',
                  'Chọn last-valid index đúng cho left/right padding và xử lý EOS/truncation.',
                  'Suy linear-head gradient và global-bias cancellation.',
                  'Tách post-hoc centering, pair-sum regularization và reward scaling.'],
        'pre': 'HF2; B7 về chain rule, DP3 về token/scoring contracts.',
        'next': 'RM2 về observation likelihood; RM3 về calibration/ensemble gauges.',
        'lab': 'scalar_head.py', 'refs': ['instruct', 'trl'],
        'summary': ['Một output thực từ head khác sigmoid của hiệu hai outputs trong BT.',
                    'Pooling/template/masks/position IDs thuộc định nghĩa scorer.',
                    'Centering không tạo utility tuyệt đối; training regularizer và scale change có tác động riêng.'],
        'quiz': [
            quiz('Nếu từng reward bị sigmoid chặn [0,1], rồi dùng σ(rA−rB), pair probabilities có thể phủ mọi (0,1) không?',
                 ['Có, luôn phủ', 'Không; gap chỉ thuộc [−1,1]', 'Chỉ cần tăng batch size', 'Không cần likelihood'], 1,
                 'Range giới hạn xấp xỉ 0,269–0,731 theo convention ấy; muốn khác phải đổi architecture/scale có chủ đích.'),
            quiz('Left padding mask [0,0,1,1]: last-valid index zero-based?', ['1', '2', '3', '0'], 2,
                 'Lấy max index có mask=1. count−1 chỉ đúng cho contiguous right-padded valid tokens bắt đầu ở 0.'),
            quiz('hW=2,hL=1,w=0,b=7: gradient loss winner-first theo w và b?',
                 ['−0,5 và 0', '+0,5 và 1', '0 và −0,5', 'Cả hai 0'], 0,
                 'Gap=0, dℓ/dd=−0,5; shared global bias khử trong pair difference.'),
            quiz('Midpoints +1,−1: bình phương global mean và mean bình phương pair sums?',
                 ['Luôn cùng 0', 'Đều α', 'Không định nghĩa được', 'Khác nhau: term đầu 0, term sau 4α'], 3,
                 'Regularizer α(rW+rL)² trên từng pair không phải square của global mean reward.')],
        'studio': ['Giải thích input→hidden state→scalar→pair likelihood và vai trò của từng sigmoid.',
                   'Suy gradient head/bias, tính pooling hai padding sides và hai centering penalties.',
                   'Nộp scoring contract có tokenizer/template/EOS/position IDs, index, empty/truncated policy và source pin.'],
    },
    'rm-observations': {
        'num': 'RM2', 'short': 'Ranking · Ties · Likelihood',
        'title': 'Likelihood cho Reward Modeling: Pair, Plackett–Luce Ranking, Tie & Ratings',
        'lede': 'Giữ event space của nhãn trước khi chọn loss và weighting.',
        'learn': ['Suy PL ranking probability và rút về BT khi K=2.',
                  'Tính full ranking khác product pair marginals.',
                  'Phân biệt soft target 0,5 với một explicit tie outcome.',
                  'Ghi prompt/pair weights, ordinal rating assumptions và split clusters.'],
        'pre': 'HF1/HF2; DP5 về soft targets/noise/cycles.',
        'next': 'RM3 về probabilistic evaluation; RM5 về criterion/user mixtures.',
        'lab': 'ranking_ties.py', 'refs': ['pl', 'ties', 'preferences', 'instruct'],
        'summary': ['Full ranking likelihood không bằng nhân mọi pair marginals của ranking.',
                    'Tie target trong binary BCE không phải P(tie) của three-outcome model.',
                    'Ratings/margins cần units; số pairs không là số người đánh giá độc lập.'],
        'quiz': [
            quiz('Strengths [3;2;1], ranking A>B>C: PL probability và product ba pair probabilities?',
                 ['Cùng 1/3', 'Cùng 3/10', '1/3 và 3/10', '1/6 và 1/3'], 2,
                 'PL=(3/6)(2/3); composite=(3/5)(3/4)(2/3). Pair events không độc lập.'),
            quiz('Equal strengths, Davidson convention tie strength=2ν√uv,ν=1: P(A),P(B),P(tie)?',
                 ['1/2,1/2,0', '1/3,1/3,1/3', '0,0,1', '1/4,1/4,1/2'], 3,
                 'Denominator u+u+2u=4u. Parameter conventions có thể khác ở nguồn khác.'),
            quiz('Binary BCE với soft target 0,5 có trực tiếp học probability của tie event không?',
                 ['Không; output event space vẫn A/B', 'Có, luôn là 0,5', 'Có nếu dropout', 'Abstain cũng luôn là tie'], 0,
                 'Cần explicit outcome model/protocol nếu muốn dự đoán hòa; indifference khác missing knowledge.'),
            quiz('MSE tới 1–5 ratings ngầm cần lưu ý gì?',
                 ['Ratings luôn là utility tuyến tính', 'Ý nghĩa khoảng cách/target/noise theo rubric, khác pair BCE', 'Không cần label mask', 'Ranking pairs độc lập hết'], 1,
                 'Ordinal order chưa mặc định là interval scale; chọn regression là modeling choice cần nêu.')],
        'studio': ['Giải thích ba meanings: binary uncertainty, explicit tie và abstention.',
                   'Tính PL và composite likelihood cho ba items rồi suy Davidson conditional-on-decisive probability.',
                   'Thiết kế schema quan sát/rubric, likelihood, weights và split groups cho ranking có ties.'],
    },
    'rm-uncertainty': {
        'num': 'RM3', 'short': 'Calibration & Ensemble Uncertainty',
        'title': 'Reward Model Uncertainty: Calibration, Gauges, Ensembles & Active Queries',
        'lede': 'Đo disagreement trên cùng event, phân biệt entropy và kiểm confidence bằng quyết định thật.',
        'learn': ['Phân biệt marginal/group calibration và temperature scaling với reward rescaling.',
                  'So probability mixture với sigmoid mean margin và raw-score gauge spread.',
                  'Suy entropy decomposition dưới finite mixture đã định.',
                  'Tách acquisition khỏi audit, đọc coverage/risk cùng selection assumptions.'],
        'pre': 'HF1/HF2/HF7; RM1 và F2 về entropy.',
        'next': 'RM4 về optimization pressure; RM5 về structured disagreement.',
        'lab': 'ensemble_uncertainty.py', 'refs': ['calibration', 'ensemble', 'preferences'],
        'summary': ['Raw-score std có thể do offset; pair probabilities/margins loại một gauge ambiguity.',
                    'Entropy decomposition chính xác trong declared mixture, chưa chứng nhận exact epistemic uncertainty.',
                    'Active-selected labels và target-distribution audit phục vụ hai mục tiêu khác nhau.'],
        'quiz': [
            quiz('Members [2,1] và [102,101] cho A/B rewards. Kết luận về pair disagreement?',
                 ['Hoàn toàn đối nghịch', 'Cùng gap=1, cùng probability; raw spread có thể chỉ do offset', 'Model sau chắc đúng hơn', 'Không tính được'], 1,
                 'Gauge shift chung không đổi pair probability; raw score spread chưa đo điều ta cần.'),
            quiz('Members p=[0,5;0,5] và p=[0,9;0,1] có cùng p̄=0,5. Entropy decomposition khác ở đâu?',
                 ['Predictive entropy khác', 'Mọi quantities bằng nhau', 'I lần lượt 0 và khoảng 0,3681', 'I luôn âm'], 2,
                 'Mean member entropy khác; I=H(mean p)−mean H(p).'),
            quiz('Global positive temperature T trên cùng pair margins thay gì?',
                 ['Có thể đổi confidence, giữ sign/rank; không tự sửa ranking errors', 'Luôn đổi ranking', 'Tự calibrate mọi nhóm', 'Không ảnh hưởng reward scale nếu dùng r/T trong RL'], 0,
                 'Calibration routes và rewards thực dùng trong optimizer cần khai báo riêng.'),
            quiz('Một ensemble đồng ý tự tin ở mọi members có bảo đảm đúng OOD không?',
                 ['Có vì std=0', 'Có nếu M lớn hơn 2', 'Có nếu chọn top entropy', 'Không; common blind spots có thể làm mọi members cùng sai'], 3,
                 'Finite deep ensemble không mặc định là calibrated posterior của mọi missing hypothesis.')],
        'studio': ['Giải thích raw-score spread, pair disagreement và label ambiguity bằng ba fixtures.',
                   'Suy I=H(p̄)−mean H(pm), tính temperature và một coverage/risk counterexample.',
                   'Nộp calibration/acquisition audit có groups, source, counts, holdouts và probability aggregation.'],
    },
    'rm-overoptimization': {
        'num': 'RM4', 'short': 'Selection & Optimization Pressure',
        'title': 'Từ RM Accuracy tới Quyết định: Best-of-N, Lỗi Hiếm, Regret & Stress Evaluation',
        'lede': 'Tính vì sao search có thể khuếch đại lỗi ở high-score tails và bảo đảm nào thật sự đủ mạnh.',
        'learn': ['Suy rare-exploit selection probability trên iid candidates.',
                  'Phân biệt pair holdout, pass@N và selected-output utility.',
                  'Chứng minh regret ≤2δ từ uniform score error trên fixed set.',
                  'Nêu limits của KL, ensembles, heuristic pessimism và adaptive evaluation.'],
        'pre': 'B6/HF5/HF7, RM3; R14 về evaluation distribution.',
        'next': 'RM5 criteria/constraints; VR6 về capstone evaluation.',
        'lab': 'selection_pressure.py', 'refs': ['overopt'],
        'summary': ['Generator cố định vẫn có selected-output distribution thay khi N đổi.',
                    'Average validation error nhỏ không tự cho uniform error trên selected extremes.',
                    'KL/ensembles/early stopping cần independent measurement, không là hard quality guarantees.'],
        'quiz': [
            quiz('Exploit có mass ε, proxy luôn thích exploit; N iid draws. Probability chọn exploit?',
                 ['ε/N', 'Luôn ε', '1−(1−ε)^N', 'N trong mọi cases'], 2,
                 'Chọn exploit khi ít nhất một draw rơi vào vùng ấy.'),
            quiz('Toy ε=0,01,uA=1,uB=0,proxy A=1,B=2,N=2: target/proxy means?',
                 ['0,99/1,01', '1/2', '0,0199/0,9801', '0,9801/1,0199'], 3,
                 'Target=(0,99)²; proxy=2−target. Đây là toy arithmetic, không là universal learning curve.'),
            quiz('Nếu |r̂−u|≤δ trên mọi candidates của fixed set, argmax r̂ có regret bound nào?',
                 ['≤2δ so với best u trong set', 'Luôn 0', 'Không cần generator coverage để tối ưu toàn universe', 'MSE nhỏ tự chứng minh cùng bound'], 0,
                 'Chèn proxy ở hai đầu và dùng argmax inequality; bound chỉ trên set ấy.'),
            quiz('Mọi ensemble members đều sai A=1,B=2 với B exploit. Mean−λstd sửa chắc không?',
                 ['Có, mọi λ', 'Không; std=0 cho cả hai nên vẫn chọn B', 'Chỉ cần gọi LCB', 'KL luôn sửa'], 1,
                 'Common-mode error không được phát hiện chỉ nhờ disagreement.')],
        'studio': ['Giải thích vì sao pair accuracy và quality của selected output là hai estimands.',
                   'Suy rare-error amplification và chứng minh uniform-error regret bound.',
                   'Thiết kế stress plan theo N/checkpoints có independent evaluator, cost, retention và stopping rule.'],
    },
    'rm-multiobjective': {
        'num': 'RM5', 'short': 'Criteria · Units · User Mixtures',
        'title': 'Multi-Objective Reward Modeling: Rubric Heads, Scalarization, Units & Người dùng',
        'lede': 'Làm rõ trade-offs trước khi gộp nhiều criteria hoặc nhiều nhóm preferences vào một scalar.',
        'learn': ['Tính scalarization và Pareto dominance trên finite vectors.',
                  'Suy weight threshold và tác động đổi units/gauges.',
                  'Phân biệt missing-head masks và structured user disagreement.',
                  'Tách constraints/absolute thresholds khỏi relative preference scores.'],
        'pre': 'HF1/HF2, RM1/RM3; KT1 về binary label semantics.',
        'next': 'RM6 về granularity; HF7 về per-group/end-to-end evaluation.',
        'lab': 'multiobjective.py', 'refs': ['multi', 'pl'],
        'summary': ['Scalarization ghi một trade-off theo units đã chọn, không tự nhận dạng một utility chân lý.',
                    'Head scale/masks/gating inputs có thể đổi objective; missing không là zero.',
                    'Pooled rate 0,5 chưa nghĩa mọi người indifferent; relative scores chưa cho pass/fail threshold tuyệt đối.'],
        'quiz': [
            quiz('A=[0,9;0,4], B=[0,6;0,9], helpfulness weight w, head hai 1−w. A thắng khi?',
                 ['Mọi w', 'w>0,625', 'w<0,625', 'w=0'], 1,
                 'RA−RB=−0,5+0,8w; A/B không dominate nhau.'),
            quiz('Nhân head hai với 10, giữ weights [0,8;0,2] sẽ luôn giữ scalar ranking không?',
                 ['Có vì rank head không đổi', 'Có vì Pareto', 'Không; cần inverse scale weight nếu muốn giữ cùng scalar', 'Không thể normalize lại'], 2,
                 'Weights có đơn vị cùng head scales; constant rescaling toàn score còn ảnh hưởng probabilities/KL.'),
            quiz('Một criterion thiếu label ở record này. Cách hiểu đúng?',
                 ['Mask và khai báo reduction/selection; không tự điền score 0', 'Luôn label 0', 'Luôn bỏ cả dataset', 'Coi như negative preference'], 0,
                 'Mean mọi observed cells và equal-head means có thể đặt head weights khác nhau.'),
            quiz('Hai nhóm ngang size có pair probabilities 0,9 và 0,1. Pooled 0,5 nói gì?',
                 ['Mọi người thấy hòa', 'Mọi người sai', 'Không cần biết target group', 'Không phân biệt được opposing preferences với indifference chỉ từ pooled rate'], 3,
                 'Aggregation có thể giấu structured heterogeneity; metadata/conditional audit cần ý nghĩa riêng.')],
        'studio': ['Giải thích scalar score đang gộp criteria và user populations nào.',
                   'Suy ngưỡng weights, đổi units, common offsets và missing-head denominators.',
                   'Nộp criterion/labels/masks/scales/gating contract cùng constraints và sensitivity report.'],
    },
    'rm-process': {
        'num': 'RM6', 'short': 'Outcome · Process · Value Targets',
        'title': 'Outcome và Process Reward Models: Target, Step Boundaries, Aggregation & Critic',
        'lede': 'Giữ đúng event và information set khi biến step labels thành solution scores hoặc RL rewards.',
        'learn': ['Phân biệt preference, outcome correctness, local validity và future return.',
                  'Định nghĩa causal step boundary, missing/neutral labels và first-error collection.',
                  'Suy chain rule và marginal intersection bounds.',
                  'Tính product/min/mean ranking và tác động dense reward tới objective.'],
        'pre': 'A4, VR2/VR4, R13; RM1/RM4.',
        'next': 'A4 credit assignment, VR6 end-to-end capstone và KD2 về surrogate gradients.',
        'lab': 'process_targets.py', 'refs': ['process', 'preferences'],
        'summary': ['Một step-validity score không tự là critic value dưới continuation policy.',
                    'Product có nghĩa joint probability khi đúng conditional events; arbitrary marginals chưa đủ.',
                    'Boundaries/neutral/missing/reduction và dense reward schedule đều thuộc scorer contract.'],
        'quiz': [
            quiz('Hai events cùng marginal 0,9. Probability cả hai đúng được xác định là 0,81 không?',
                 ['Có, luôn nhân', 'Có vì model nói probability', 'Không; có thể từ 0,8 tới 0,9 với dependence khác nhau', 'Luôn 0,9'], 2,
                 'Product của marginals cần independence; chain rule dùng đúng conditional probabilities là câu khác.'),
            quiz('A step scores [0,99;0,51], B=[0,7;0,7]. Mean/min/product thích gì?',
                 ['Đều B', 'Đều A', 'B/A/B', 'A/B/A'], 3,
                 'Mean 0,75>0,7; min 0,51<0,7; product 0,5049>0,49.'),
            quiz('Cùng prefix hợp lệ nhưng continuation success probability 0,9 hoặc 0,2. Critic binary-terminal value?',
                 ['Thay theo continuation policy; không tự bằng local validity', 'Luôn 1', 'Luôn step score', 'Không phụ thuộc policy'], 0,
                 'Vπ là expected future return; local validity là nhãn khác.'),
            quiz('Missing step labels sau first error nên được xử lý thế nào?',
                 ['Mọi label đều tự thành negative', 'Theo collection/mask contract; không suy missing là sai', 'Coi tất cả neutral=positive không cần báo', 'Bỏ causal mask'], 1,
                 'Đó có thể là vùng không được chấm; target/event/information set cần giữ riêng.')],
        'studio': ['Giải thích preference RM, correctness ORM, local PRM và critic bằng cùng một prefix.',
                   'Suy chain rule/bounds, tính ba reductions và ví dụ đổi step count.',
                   'Nộp process data/scoring contract có causal context, boundaries, masks, neutral handling và task evaluation.'],
    },
}


def new_lessons():
    sections = {}
    for filename in ['scorer_observations.md', 'uncertainty_optimization.md', 'objectives_process.md']:
        part = read_sections(filename, directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate RM prose ID')
        sections.update(part)
    if set(sections) != set(METADATA):
        raise ValueError('RM prose/metadata ID mismatch')
    output = []
    for lesson_id, m in METADATA.items():
        blocks = [{'t': 'meaning', 'why': m['lede'], 'learn': m['learn'], 'pre': m['pre'], 'next': m['next']}, *deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t': 'code', 'title': m['num']+' · Lab CPU hữu hạn', 'lang': 'Python · standard library',
             'prompt': '<p>Tự suy và dự đoán trước khi mở reference. Thay một assumption và giải thích kết luận nào đổi.</p>',
             'solution': (LAB_DIR / m['lab']).read_text(encoding='utf-8'),
             'explain': 'Finite arithmetic/analytic derivatives phục vụ học cơ chế; không là neural RM, upstream trainer hoặc kết quả đã đo.'},
            {'t': 'summary', 'items': m['summary']},
            {'t': 'reflist', 'title': 'Primary sources và source pin',
             'items': [{'t': SOURCES[k][0], 'u': SOURCES[k][1]} for k in m['refs']]},
            {'t': 'quiz', 'qs': m['quiz']},
        ])
        output.append({k: m[k] for k in ['num', 'short', 'title', 'lede']} |
                      {'id': lesson_id, 'group': GROUP, 'studioPrompts': m['studio'], 'blocks': blocks})
    return output


def curriculum_data():
    path = ' → '.join('[RM'+str(i)+'](lesson:'+id+')' for i, id in enumerate(METADATA, 1))
    messages = {
        'roadmap': 'Sau B6/HF1/HF2, học nhánh '+path+' để nối loại nhãn tới scorer, uncertainty, selection stress và process/value targets.',
        'resources': 'Nhánh Reward Modeling: '+path+'. Có primary sources, source pin, derivations, ví dụ/lab hữu hạn và các contracts train/chấm/evaluate riêng.',
        'b-reward': 'Nhánh '+path+' đào sâu các ý đã giới thiệu ở B6. RM3 tách raw-score gauge spread khỏi disagreement; RM4 tính rare-error amplification; RM6 nối process labels với solution reduction và critic targets.',
        'hf-reward': 'Đọc tiếp '+path+'. RM1 có scalar-head/source contract; RM2 có ranking/tie likelihood; RM3 có calibration/uncertainty; RM4 có decision stress; RM5 có criteria/units; RM6 có outcome/process/value distinction.',
        'hf-data': '[RM2](lesson:rm-observations) viết full-ranking và explicit-tie likelihood; [RM3](lesson:rm-uncertainty) tách acquisition/audit; [RM5](lesson:rm-multiobjective) có criteria masks và structured preference mixtures.',
        'hf-objective': '[RM1](lesson:rm-scorer) phân biệt reward centering, regularization và scale; [RM5](lesson:rm-multiobjective) cho ví dụ criterion units/gating làm scalar objective đổi.',
        'hf-selection': '[RM4](lesson:rm-overoptimization) tính selected distribution thay theo N, regret bound và pass@N khác selected correctness. [RM3](lesson:rm-uncertainty) nêu limits của ensemble confidence.',
        'hf-evaluation': '[RM3](lesson:rm-uncertainty) có group calibration/coverage-risk; [RM4](lesson:rm-overoptimization) có stress theo N/checkpoint; [RM5](lesson:rm-multiobjective) yêu cầu vector/slice metrics cùng aggregate.',
        'g6-credit': '[RM6](lesson:rm-process) đào sâu labels/causal step boundaries, chain rule và aggregation. Local validity không tự là Vπ của continuation policy; thêm dense scores có thể đổi terminal objective.',
        'vr-verifiers': '[RM6](lesson:rm-process) tách correctness outcome label khỏi local step validity và scalar preference. Labels/checker versions và missingness vẫn cần protocol khi học scorer từ kết quả verifier.',
        'kto-objective': '[RM2](lesson:rm-observations)/[RM5](lesson:rm-multiobjective) mở rộng label event spaces và rubric heads; relative score chưa tự xác định threshold chấp nhận tuyệt đối.',
        'fw-post': '[RM1](lesson:rm-scorer) đọc RewardTrainer source theo pin, logits/masks/centering; [RM3](lesson:rm-uncertainty)/[RM4](lesson:rm-overoptimization) giúp chọn metrics có đúng estimand.',
    }
    return {'new_lessons': new_lessons(),
            'expansions': {id: [{'t': 'p', 'x': inline(message)}] for id, message in messages.items()},
            'corrections': json.loads((DATA_DIR / 'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date': '2026-12-03', 'runtime_validation': 'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Reward Modeling lessons already registered')
    insertion = next(i for i,l in enumerate(output) if l['id']=='hf-reward') + 1
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {l['id']:l for l in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key]!=change['old']:
            raise ValueError('Stale Reward Modeling correction: '+change['lesson_id'])
        target[key]=deepcopy(change['new'])
    for id,blocks in data['expansions'].items():
        lesson=lookup[id]
        index=next((i for i,b in enumerate(lesson['blocks']) if b['t']=='quiz'),len(lesson['blocks']))
        lesson['blocks'][index:index]=deepcopy(blocks)
    for lesson in output:
        n=0
        for block in lesson.get('blocks',[]):
            if block['t']=='h3':
                n+=1
                block.setdefault('idx',lesson['num']+'.'+str(n))
    return output


def reward_modeling_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst REWARD_MODELING_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=REWARD_MODELING_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Reward Modeling lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='hf-reward');
  if(insertion<0)throw new Error('Missing Reward Modeling insertion anchor');
  LESSONS.splice(insertion+1,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Reward Modeling correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Reward Modeling correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Reward Modeling expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Reward Modeling foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
