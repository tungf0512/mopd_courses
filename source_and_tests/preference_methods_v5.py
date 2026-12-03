"""IPO/SimPO/KTO foundations; authoring imports never execute lab bodies."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/preference_methods_v5'
LAB_DIR = REPO_ROOT / 'labs/preference_methods_v5'
MARKER = '/* IPO SimPO KTO foundations · v5 · 2026-12-03 */'
SOURCES = {
    'ipo': ('Azar et al. · Identity-Ψ objective, Eq.8–17 và assumptions', 'https://arxiv.org/html/2310.12036v2'),
    'simpo': ('Meng, Xia, Chen · SimPO §2 và Appendix E–F', 'https://arxiv.org/html/2405.14734v3'),
    'kto': ('Ethayarajh et al. · KTO §4.1–4.2, utility, proxy và weights', 'https://arxiv.org/html/2402.01306v5'),
    'trl_ipo': ('TRL pinned source · IPO score normalization và squared target', 'https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/dpo_trainer.py#L1520-L1531'),
    'simpo_code': ('Authors pinned SimPO source · loss, means, masks và metrics', 'https://github.com/princeton-nlp/SimPO/blob/1b3e8f3528a23bce3da514a2dce8ea7490d4bc75/scripts/simpo_trainer.py#L560-L730'),
    'trl_kto': ('TRL pinned source · mismatched stream, detached point và class losses', 'https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/kto_trainer.py#L1525-L1600'),
    'halos': ('Authors HALOs pinned source · sequence rewards và KTO reduction', 'https://github.com/ContextualAI/HALOs/blob/4831988636b4cbc1c30c0bce78df568cf0f8103b/train/trainers.py#L851-L917'),
}

METADATA = {
    'ipo-objective': {
        'num': 'IP1', 'group': 'Preference Optimization · IPO', 'short': 'IPO · Population Objective',
        'title': 'IPO từ Expected Wins tới Policy: Identity Mapping, Opponent Distribution & KL',
        'lede': 'Suy policy tối ưu khi identity preference score là xác suất thắng đối thủ từ một distribution đã định.',
        'learn': ['Phân biệt opponent μ với reference q và nêu assumptions về preference probabilities.',
                  'Suy gμ và closed-form optimum của reward-minus-KL.',
                  'Tính two-action và cyclic cases, phân biệt preference rate với generation probability.',
                  'Nêu giới hạn coverage và phạm vi của finite-logit statements.'],
        'pre': 'HF3, DP1 và DP4; F2/F3 về probability, log-ratios và KL.',
        'next': 'IP2 suy sampled target; SP1 và KT1 dùng objectives khác.',
        'lab': 'ipo_population.py', 'refs': ['ipo'],
        'summary': ['Identity-Ψ score tối ưu expected wins đối với μ, chưa cần Bradley–Terry reward fit mọi pair.',
                    'μ chọn đối thủ; q neo regularization; thay μ có thể đổi optimum.',
                    'Finite optimum trong setting lý tưởng không là bảo đảm mọi neural run hết overfit.'],
        'quiz': [
            quiz('Hai actions, μ=q uniform, p(A≻B)=0,8, τ=1. IPO generation probability của A?',
                 ['0,8', 'Khoảng 0,5744', '1', '0,3'], 1, 'gA=0,65,gB=0,35; reference odds bằng 1 nên πA=σ(0,3).'),
            quiz('Vai trò μ và q trong IP1?', ['Luôn cùng một object', 'Đều là reward networks', 'μ chọn opponents; q neo KL', 'μ là optimizer'], 2,
                 'Dataset/comparison distribution và regularization reference là hai lựa chọn khác nhau.'),
            quiz('Cycle A>B, B>C, C>A đều xác suất 0,8; μ uniform. gμ của ba actions?',
                 ['Đều 0,5 nên π*=q', 'Luôn chọn A', 'Đều 0,8 nên bỏ q', 'Không thể tính'], 0,
                 'Mỗi action có một win rate 0,8, một 0,2 và self 0,5; mean bằng 0,5.'),
            quiz('Một quadratic theo free logits cho phép kết luận nào?',
                 ['Mọi transformer loss convex theo weights', 'Không cần coverage', 'Mọi optimizer đạt optimum', 'Chỉ có phạm vi theo parameterization/assumptions đã suy'], 3,
                 'Không chuyển theorem finite-distribution sang arbitrary neural weights hoặc missing comparison support.')],
        'studio': ['Giải thích vì sao preference rate 0,8 và generation probability không cần bằng nhau.',
                   'Suy gμ, Lagrange optimum và log-ratio gap trên hai actions, rồi đổi μ ở cycle.',
                   'Đặc tả candidate source, opponent distribution, reference và coverage của dataset IPO.'],
    },
    'ipo-estimation': {
        'num': 'IP2', 'group': 'Preference Optimization · IPO', 'short': 'IPO · Target & Estimator',
        'title': 'IPO trên Dữ liệu Cặp: Target 1/(2τ), Symmetry, Noisy Labels & Score Convention',
        'lede': 'Tách population root, sampled winner-first target và normalization của một trainer cụ thể.',
        'learn': ['Suy target qua symmetrization và constant không phụ thuộc policy.',
                  'Tính derivative đổi chiều và repeated-pair optimum.',
                  'Giải least-squares compromise khi các edge targets không cùng khớp.',
                  'Đối chiếu sequence theorem với mean-token convention của source đã ghim.'],
        'pre': 'IP1; DP3 về scores/masks, DP5 về repeated labels.', 'next': 'SP1 so finite target với margin; FW3 đọc source theo version.',
        'lab': 'ipo_estimator.py', 'refs': ['ipo', 'trl_ipo'],
        'summary': ['Winner-first squared target c=1/(2τ) tới từ expected-loss symmetry, không là win probability.',
                    'Derivative 2(h−c) kéo gap xuống khi vượt c; noisy/conflicting edges thường không cho zero loss.',
                    'Length-normalized implementation cần ghi riêng khỏi theoretical sequence gap.'],
        'quiz': [
            quiz('τ=1,h=1: derivative của (h−1/(2τ))² theo h?', ['−1', '0', '+1', '+2'], 2, '2(1−0,5)=1; gradient descent giảm gap trên coordinate này.'),
            quiz('Repeated canonical pair p=0,8,c=0,5: optimum h và minimum expected loss?',
                 ['0,5 và 0', '0,8 và 0,16', '0,3 và 0', '0,3 và 0,16'], 3, 'h*=(2p−1)c; thay vào hai hướng nhãn cho risk 0,16.'),
            quiz('Ba edges A>B, B>C, A>C cùng target c>0 có đồng thời khớp additive scores không?',
                 ['Không, vì hAC=hAB+hBC', 'Có, luôn bằng c', 'Có nếu đổi tên β', 'Chỉ cần đảo mọi labels'], 0,
                 'Hai edges đầu đòi hAC=2c, mâu thuẫn edge cuối đòi c.'),
            quiz('Source IPO pin chia scores cho completion lengths. Cách đọc đúng?',
                 ['Mọi theorem sequence sums tự giữ nguyên', 'Ghi convention này và map parameter theo công thức target', 'IPO không dùng reference', 'Có thể bỏ EOS tùy ý'], 1,
                 'Tên algorithm không xác định mọi score convention; sums/means có thể đổi gaps ở variable lengths.')],
        'studio': ['Giải thích vì sao IPO có gradient đổi chiều còn hard-label logistic không có finite zero-gradient margin.',
                   'Hoàn thành bình phương, suy repeated-pair optimum rồi giải ba-edge compromise.',
                   'Viết contract pair sampling, weights, score sum/mean và τ/β cho một IPO implementation.'],
    },
    'simpo-objective': {
        'num': 'SP1', 'group': 'Preference Optimization · SimPO', 'short': 'SimPO · Scores & Margin',
        'title': 'SimPO từ Mean Log-Probability tới Margin: β, γ, Gradient & Reference-Free',
        'lede': 'Hiểu base sigmoid objective, đơn vị margin và giới hạn của diễn giải xác suất.',
        'learn': ['Viết mean-token score và phân biệt geometric probability với response distribution.',
                  'Map γ và γ/β theo đúng source parameter.',
                  'Suy per-token gradients và chỉ ra margin không là finite stopping target.',
                  'Phân biệt shifted surrogate, calibrated choice probability và explicit KL.'],
        'pre': 'DP2/DP3; IP2 để so squared target.', 'next': 'SP2 về lengths/shared prefix/masks và source metrics.',
        'lab': 'simpo_margin.py', 'refs': ['simpo', 'simpo_code'],
        'summary': ['Base SimPO dùng softplus(−[β(aW−aL)−γ]) với a là mean completion log-prob.',
                    'Tại shifted margin bằng 0, loss ln2 và gradient vẫn khác 0.',
                    'Reference-free không tạo hard KL guarantee hoặc tự loại length bias.'],
        'quiz': [
            quiz('aW=−1,aL=−1,4,β=2,γ=0,6. Shifted margin?', ['0,8', '0,2', '0,4', '1,4'], 1, 'β(aW−aL)−γ=0,8−0,6=0,2.'),
            quiz('Khi aW−aL=γ/β trong base sigmoid SimPO?',
                 ['Loss và gradient bằng 0', 'Loss vô hạn', 'Không thể xảy ra', 'Loss ln2, derivative theo gap bằng −β/2'], 3,
                 'Target margin là shift của logistic, không là finite optimum của squared IPO.'),
            quiz('Nếu source nhận gamma_beta_ratio=k, paper γ bằng gì?', ['βk', 'k/β', 'k trong mọi β', 'β/k'], 0,
                 'Source nhân β ngoài (gap−k), nên γ=βk.'),
            quiz('Cộng hai shifted sigmoid scores cho hai orientations tại d=0,γ>0 cho gì?',
                 ['Luôn 1', 'Luôn 2', '2σ(−γ)<1; không đọc cả hai như complementary choice probabilities', 'Một exact human calibration'], 2,
                 'Margin surrogate/orientation phải được đặc tả; shifted objective chưa là calibrated binary choice law cả hai hướng.')],
        'studio': ['Giải thích margin γ khác target squared IPO và khác cộng cùng hằng số vào hai rewards.',
                   'Suy derivative theo mean score và từng valid token; tính fixture β=2,γ=0,6.',
                   'Map paper symbols sang source flags, tách base loss khỏi smoothing/hinge/SFT branches.'],
    },
    'simpo-contracts': {
        'num': 'SP2', 'group': 'Preference Optimization · SimPO', 'short': 'SimPO · Length & Source',
        'title': 'SimPO và Độ dài: Rank Reversal, Shared Prefix, Masks & Đánh giá Công bằng',
        'lede': 'Tính xem normalization đổi điểm số ra sao trước khi diễn giải generation quality hoặc length bias.',
        'learn': ['Dựng cặp có joint-probability rank khác mean-token rank.',
                  'Suy vì sao shared score không khử sau khi chia hai lengths khác nhau.',
                  'Ghi causal shift/masks/EOS/truncation và empty-completion contract.',
                  'Đọc strict raw-score metric riêng với shifted training margin.'],
        'pre': 'SP1; DP3 về score contracts và DP5/HF7 về evaluation.', 'next': 'KT1/KT2 về unpaired labels; FW3 đọc trainer branches.',
        'lab': 'simpo_lengths.py', 'refs': ['simpo', 'simpo_code'],
        'summary': ['Length normalization đổi objective và có thể đổi thứ hạng responses.',
                    'Shared prefix summands có hệ số khác nhau khi lengths khác; vẫn giữ toàn bộ conditioning history.',
                    'Raw-score accuracy, shifted-margin satisfaction và generation quality là các phép đo khác nhau.'],
        'quiz': [
            quiz('W có hai token probabilities 0,4/0,9; L có một token 0,5. Mean-score và joint-prob ranks?',
                 ['Cả hai thích W', 'Cả hai thích L', 'Mean thích W; joint thích L', 'Không tính được'], 2,
                 'Geometric scores 0,6>0,5 nhưng joint 0,36<0,5; cây hợp lệ được dựng trong bài.'),
            quiz('Shared summand h, lengths 3 và 2: hệ số h trong mean-score gap?', ['0', '−1/6', '+1/6', '1'], 1,
                 '1/3−1/2=−1/6; không khử như cùng sequence-sum convention.'),
            quiz('Ở authors source pin, strict reward accuracy dùng condition nào?',
                 ['Mean gap > γ/β luôn', 'Loss = 0', 'Generated answer đúng rubric', 'Raw chosen reward > raw rejected reward'], 3,
                 'Training subtracts margin, còn strict metric so raw rewards. Hai thresholds khác khi γ>0.'),
            quiz('Length normalization bảo đảm điều gì?',
                 ['Một score convention cụ thể; không bảo đảm mọi dataset hết length bias', 'Mọi completion dài bằng nhau', 'Mọi shared token bỏ được', 'Không cần mask/EOS'], 0,
                 'Quality, repetition, stopping, labels và content đều có thể còn tương quan với lengths.')],
        'studio': ['Giải thích mean-token score và xác suất joint của một response khác nhau ra sao.',
                   'Tự tính rank reversal và shared-prefix coefficient, rồi thay EOS/length convention.',
                   'Lập ablation protocol có normalization, γ/β, same data/budget, length strata và retention.'],
    },
    'kto-objective': {
        'num': 'KT1', 'group': 'Preference Optimization · KTO', 'short': 'KTO · Utility & Gradient',
        'title': 'KTO từ Nhãn Đơn tới Utility: Reference Point, Prospect Inspiration & Saturation',
        'lede': 'Tách desirable labels khỏi pair rankings và suy bounded utility với point giữ cố định trong backward.',
        'learn': ['Phân biệt absolute rubric label với relative winner/loser.',
                  'Viết unscaled log-ratio, KL point và β đúng đơn vị.',
                  'Suy desirable/undesirable losses và derivatives.',
                  'So saturation với BCE và nói rõ stop-gradient/scope prospect-theory inspiration.'],
        'pre': 'HF1/HF3, DP3 và PG4.', 'next': 'KT2 về biased point, reductions và class weighting.',
        'lab': 'kto_utility.py', 'refs': ['kto', 'trl_kto'],
        'summary': ['Standard KTO cần reference q dù không cần paired supervision/reward network.',
                    'LD=λDσ(−s), LU=λUσ(s); không là negative-log-sigmoid BCE.',
                    'Detached-point gradient mạnh nhất gần s=0 và bão hòa ở cả hai extremes.'],
        'quiz': [
            quiz('Một winner trong pair có tự là desirable theo rubric không?',
                 ['Luôn có', 'Không; cả hai responses có thể tốt hoặc đều xấu', 'Chỉ cần đổi tên column', 'Loser luôn unsafe'], 1,
                 'Pair ranking là relative; binary conversion cần giả định/data protocol rõ.'),
            quiz('d chưa nhân β,κ là KL cùng đơn vị. Logit KTO đúng?',
                 ['βd−κ trong mọi β', 'd−βκ', 'β(d−sg(κ))', 'σ(d)+κ'], 2, 'Nhân β cả centered log-ratio để giữ đơn vị; κ detached trong backward.'),
            quiz('Với desirable, β=λ=1,κ=0,d=−10, KTO derivative so với BCE?',
                 ['Magnitude rất nhỏ; BCE gần 1', 'Cả hai gần 1', 'Cả hai bằng 0 chính xác', 'KTO tăng d sai chiều'], 0,
                 'KTO magnitude σ(s)σ(−s), BCE positive-label magnitude σ(−s).'),
            quiz('Point được tính lại mỗi step nhưng detached. Derivative trong KT1 là gì?',
                 ['Total derivative qua mọi policy distribution', 'Không có gradient actor', 'Gradient của q', 'Derivative của surrogate với point frozen ở backward đó'], 3,
                 'Dynamic values giữa steps và computational graph trong step là hai vấn đề khác nhau.')],
        'studio': ['Giải thích vì sao unpaired labels và reference-free là hai properties độc lập.',
                   'Suy utility/loss/gradient hai classes và so BCE tại s=−10,0,+10.',
                   'Viết rubric và chuyển đổi pair-to-binary có assumptions; chỉ ra cases cả hai tốt/xấu.'],
    },
    'kto-reference': {
        'num': 'KT2', 'group': 'Preference Optimization · KTO', 'short': 'KTO · Proxy & Data Weights',
        'title': 'KTO Reference Point trong Thực hành: Biased Proxy, Clamp, Batch & Class Weights',
        'lede': 'Đọc đúng đại lượng tên KL và effective training distribution trước khi đánh giá update.',
        'learn': ['Phân biệt on-policy exact KL với mismatched-output surrogate.',
                  'Tính proposal-mismatch và clamp-order counterexamples.',
                  'Đối chiếu source reductions với counts/rank assumptions.',
                  'Tính effective class masses khi sampler và λ cùng thay đổi.'],
        'pre': 'KT1; PG4/PG5, HF1/HF7 và DP3.', 'next': 'HF7 generation evaluation; FW3 source review theo version.',
        'lab': 'kto_reference.py', 'refs': ['kto', 'trl_kto', 'halos'],
        'summary': ['Xoay outputs không tạo samples từ π(.|x); clamped batch point là biased surrogate.',
                    'Mean/clamp order và denominators có thể đổi point; tên KL chưa xác định estimator.',
                    'ρDλD và ρUλU phụ thuộc sampler thực; weights không tự sửa selection bias hoặc missing coverage.'],
        'quiz': [
            quiz('p=[0,8;0,2],q=uniform,external proposal=uniform. Exact KL và clamped external mean?',
                 ['Cả hai 0', 'Cả hai 0,1927', '0 và 0,1927', 'Khoảng 0,1927 và 0'], 3,
                 'Ep log(p/q)>0 nhưng Euniform log(p/q)<0; clamp proxy về 0 không đo exact KL.'),
            quiz('Raw scores [−2;+1]: clamp(mean) và mean(clamp từng score)?',
                 ['0 và 0,5', 'Cả hai 0', 'Cả hai 0,5', '−0,5 và 1'], 0, 'Thứ tự mean và nonlinear clamp thay đại lượng.'),
            quiz('Sampler đổi desirable từ 10% lên 50%, vẫn λD/λU=9/1. Weighted masses mới?',
                 ['0,9/0,9 như cũ', '4,5/0,5', '0,5/4,5', '1/1 bắt buộc'], 1,
                 'Nhân prevalence sau sampling với class weights; correction có thể bị làm hai lần ngoài ý định.'),
            quiz('Mean local means bằng raw global mean khi nào trong cách tổng hợp đang xét?',
                 ['Luôn đúng bất kể counts', 'Chỉ cần gọi all-gather', 'Khi local counts bằng nhau, hoặc có weighting đúng counts', 'Clamp trước luôn sửa được'], 2,
                 'Unequal local counts làm equal-weight mean của means đổi trọng số records.')],
        'studio': ['Giải thích vì sao point bằng 0 chưa chứng minh actor KL bằng 0.',
                   'Tính exact/proxy KL và ba rank/clamp reductions, rồi suy effective class weights.',
                   'Nộp contract labels, reference, proposal, stop-gradient, counts/ranks, λ và generation holdouts.'],
    },
}


def new_lessons():
    sections = {}
    for filename in ['ipo.md', 'simpo.md', 'kto.md']:
        part = read_sections(filename, directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate preference-method prose ID')
        sections.update(part)
    if set(sections) != set(METADATA):
        raise ValueError('Preference-method prose/metadata ID mismatch')
    output = []
    for lesson_id, m in METADATA.items():
        blocks = [{'t': 'meaning', 'why': m['lede'], 'learn': m['learn'], 'pre': m['pre'], 'next': m['next']}, *deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t': 'code', 'title': m['num']+' · Lab CPU tính hữu hạn', 'lang': 'Python · standard library',
             'prompt': '<p>Tự suy và dự đoán output trước. Đổi một assumption rồi giải thích kết luận nào còn giữ.</p>',
             'solution': (LAB_DIR / m['lab']).read_text(encoding='utf-8'),
             'explain': 'Finite arithmetic và analytic score derivatives để học cơ chế; không là upstream trainer hoặc kết quả training đã đo.'},
            {'t': 'summary', 'items': m['summary']},
            {'t': 'reflist', 'title': 'Primary sources và implementation đã ghim',
             'items': [{'t': SOURCES[k][0], 'u': SOURCES[k][1]} for k in m['refs']]},
            {'t': 'quiz', 'qs': m['quiz']},
        ])
        output.append({k: m[k] for k in ['num', 'group', 'short', 'title', 'lede']} |
                      {'id': lesson_id, 'studioPrompts': m['studio'], 'blocks': blocks})
    return output


def curriculum_data():
    paths = ['[IP1](lesson:ipo-objective) → [IP2](lesson:ipo-estimation)',
             '[SP1](lesson:simpo-objective) → [SP2](lesson:simpo-contracts)',
             '[KT1](lesson:kto-objective) → [KT2](lesson:kto-reference)']
    messages = {
        'roadmap': 'Sau DP1–DP5/S6, ba nhánh preference optimization: '+ '; '.join(paths)+'. Mỗi nhánh có derivation, tính tay, lab CPU, quiz và câu hỏi tự giải.',
        'resources': 'Đọc sâu các biến thể: '+ '; '.join(paths)+'. IPO finite target, SimPO shifted margin và KTO bounded utility là ba thiết kế khác nhau; source pin ghi score/reduction conventions.',
        'sys-dpo': 'Các mô tả biến thể ở S6 là phần mở đầu. Đọc '+ '; '.join(paths)+' để suy objective/gradient và phân biệt assumptions của từng phương pháp.',
        'dpo-objective': '[IP1](lesson:ipo-objective) suy identity expected-win objective không cần BT representation; [SP1](lesson:simpo-objective) và [KT1](lesson:kto-objective) giải objectives với score/labels khác.',
        'dpo-gradients': '[IP2](lesson:ipo-estimation) có squared gradient đổi chiều ở target hữu hạn; [SP1](lesson:simpo-objective) có margin nhưng gradient không dừng ở margin; [KT1](lesson:kto-objective) có utility gradient bão hòa ở cả hai extremes.',
        'dpo-contracts': '[IP2](lesson:ipo-estimation)/[SP2](lesson:simpo-contracts) đối chiếu sums/means và shared prefix; [KT2](lesson:kto-reference) ghi KTO proxy/masks/reference theo source pins.',
        'dpo-coverage': '[IP1](lesson:ipo-objective)/[IP2](lesson:ipo-estimation) nêu finite targets trong phạm vi population/estimator; coverage/identifiability vẫn cần được kiểm riêng.',
        'hf-data': '[KT1](lesson:kto-objective) giải vì sao winner/loser không tự tương đương desirable/undesirable; [KT2](lesson:kto-reference) có selection bias, sampling và effective class weights.',
        'hf-selection': 'Ba nhánh '+ '; '.join(paths)+' giúp chọn theo supervision và objective. Không chọn chỉ theo tên reference-free hoặc unpaired: cần score/data contracts và same-budget generation evaluation.',
        'hf-objective': '[IP1](lesson:ipo-objective) dùng expected win score trong reward-minus-KL; [KT1](lesson:kto-objective) tách reference distribution khỏi reference point và đơn vị β.',
        'hf-evaluation': '[SP2](lesson:simpo-contracts) tách raw accuracy khỏi shifted margin; [KT2](lesson:kto-reference) tách batch proxy khỏi exact policy KL. Train metrics chưa thay generation/retention holdouts.',
    }
    return {'new_lessons': new_lessons(),
            'expansions': {k: [{'t': 'p', 'x': inline(v)}] for k, v in messages.items()},
            'corrections': json.loads((DATA_DIR / 'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date': '2026-12-03', 'runtime_validation': 'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('IPO/SimPO/KTO lessons already registered')
    insertion = next(i for i,l in enumerate(output) if l['id']=='sys-dpo') + 1
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {l['id']:l for l in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key]!=change['old']:
            raise ValueError('Stale IPO/SimPO/KTO correction: '+change['lesson_id'])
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


def preference_methods_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst PREFERENCE_METHODS_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=PREFERENCE_METHODS_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate IPO/SimPO/KTO lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='sys-dpo');
  if(insertion<0)throw new Error('Missing preference methods insertion anchor');
  LESSONS.splice(insertion+1,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('IPO/SimPO/KTO correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale IPO/SimPO/KTO correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('IPO/SimPO/KTO expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for IPO/SimPO/KTO foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
