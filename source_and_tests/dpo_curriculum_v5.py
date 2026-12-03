"""DPO foundations from objective to pair data; importing never executes labs."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections
from rlvr_curriculum_v5 import video_blocks

DATA_DIR = REPO_ROOT / 'curriculum_data/dpo_v5'
LAB_DIR = REPO_ROOT / 'labs/dpo_v5'
MARKER = '/* DPO foundations · v5 · 2026-12-03 */'
GROUP = 'Preference Optimization · Nền tảng DPO'
TRL_SHA = 'eff0e0507d1a9b0030818e14152ab3dda17dc9cb'
SOURCES = {
    'dpo': ('Rafailov et al. · DPO, §3–5, Eq.7 và gradient ở §4; Appendix A.1–A.2', 'https://arxiv.org/html/2305.18290v3'),
    'ipo': ('Azar et al. · preference assumptions, coverage và deterministic-data overfitting', 'https://arxiv.org/html/2310.12036v2'),
    'robust': ('Chowdhury et al. · Robust DPO, symmetric flips và corrected risk', 'https://arxiv.org/html/2403.00409v2'),
    'trl_docs': ('Hugging Face · DPO Trainer: dataset format và metric definitions', 'https://huggingface.co/docs/trl/dpo_trainer'),
    'trl_source': ('TRL pinned source · completion scoring, reference adapters và loss branches', f'https://github.com/huggingface/trl/blob/{TRL_SHA}/trl/trainer/dpo_trainer.py'),
    'trl_config': ('TRL pinned config · loss, divergence và dropout conventions', f'https://github.com/huggingface/trl/blob/{TRL_SHA}/trl/trainer/dpo_config.py'),
}

METADATA = {
    'dpo-objective': {
        'num': 'DP1', 'short': 'Reward ↔ Policy ↔ Preference',
        'title': 'Dẫn xuất DPO từ đầu: KL Objective, Reward Equivalence, Reference & Bradley–Terry',
        'lede': 'Nối reward-to-policy map với likelihood preference, rồi phân biệt generation probability, preference probability và implicit reward.',
        'learn': ['Suy objective decomposition và inverse reward map với assumptions hữu hạn.',
                  'Giải thích reward classes và vì sao normalized implicit reward có Z=1.',
                  'Suy DPO pair likelihood từ Bradley–Terry và same-prompt cancellation.',
                  'Tách định lý distribution lý tưởng khỏi finite-data neural fitting.'],
        'pre': 'B6/HF2: Bradley–Terry; HF3: KL objective; B7 và F2/F3.',
        'next': 'DP2 về gradient/β; DP3 về scored events; S6 cho bài DPO nhập môn.',
        'lab': 'reward_policy.py', 'refs': ['dpo', 'ipo'],
        'summary': ['DPO là một likelihood theo reward reparameterization; không cần biết partition function để so pair cùng prompt.',
                    'Reward class có offset theo prompt; implicit rewards phụ thuộc reference và β.',
                    'Preference probability không phải generation probability hoặc factual correctness.'],
        'quiz': [
            quiz('q=[0,8;0,2], r=[0;ln4], β=1: generation probability B và BT probability B thắng A?',
                 ['0,5 và 0,8', 'Cả hai 0,5', '0,8 và 0,5', 'Cả hai 0,8'], 0,
                 'Hai unnormalized policy weights đều 0,8; BT dựa reward gap ln4 cho probability 4/5.'),
            quiz('Đặt rtilde=βlog(π/q) với distributions dương/chuẩn hóa hữu hạn: partition function của đại diện này?',
                 ['Luôn 0', 'Không tồn tại', '1 vì Σq exp(rtilde/β)=Σπ', 'Bằng mọi raw Z không cần offset'], 2,
                 'Chọn một representative của reward class; raw reward có thể có Z khác 1.'),
            quiz('Vì sao logZ khử khi suy loss DPO chuẩn?',
                 ['Vì mọi KL bằng 0', 'Vì outputs có cùng length', 'Vì reference bị bỏ', 'Cùng prompt/conditioning cho cả pair nên cộng cùng offset rồi lấy hiệu'], 3,
                 'Pair khác prompts không tự có cùng normalizer hoặc cùng offset.'),
            quiz('Closed-form reward-to-policy optimum có bảo đảm neural DPO trên mọi finite dataset đạt đúng reward chân lý không?',
                 ['Có, không cần assumptions', 'Không; còn preference model, coverage, expressivity và optimization', 'Chỉ cần một pair', 'Chỉ cần tắt PPO'], 1,
                 'Reparameterization không tự giải identifiability, misspecification hoặc generalization.')],
        'studio': ['Giải thích ba probabilities/scores khác nhau bằng một pair có reference lệch.',
                   'Suy J=βlogZ−βKL và inverse reward; tính ví dụ q=[0,8;0,2], r=[0;ln4].',
                   'Nộp assumptions map cho một DPO protocol: reference, candidate source, preference likelihood và policy family.'],
    },
    'dpo-gradients': {
        'num': 'DP2', 'short': 'DPO Gradient · β · Saturation',
        'title': 'Gradient DPO và Vai trò của β: Logistic Weighting, Initialization & Shared Parameters',
        'lede': 'Suy derivative theo margin, log-prob scores và parameters để đọc loss/logs đúng phạm vi.',
        'learn': ['Suy hệ số βσ(−m) và hai score derivatives.',
                  'Giải thích actor=reference có loss ln2 nhưng gradient thường khác 0.',
                  'Phân biệt β ở ideal optimum với β trong gradient tại checkpoint cố định.',
                  'Nêu vì sao score-gradient signs không bảo đảm chosen likelihood tăng mỗi step.'],
        'pre': 'DP1, B7, F3; HF2 có logistic likelihood; PG4 giúp đọc graph.',
        'next': 'DP3 về actor/reference forwards; DP4 về loss invariance và unseen mass.',
        'lab': 'dpo_gradients.py', 'refs': ['dpo'],
        'summary': ['Gradient chuẩn là −βσ(−m)(∇logπchosen−∇logπrejected), reference frozen.',
                    'β=0 trực tiếp làm standard loss constant; không phải reference-free DPO.',
                    'Logistic weighting không tự lọc wrong labels hoặc bảo đảm generation quality.'],
        'quiz': [
            quiz('m là chosen-minus-rejected implicit margin. Hệ số dương c trong gradient −c(∇a−∇b)?',
                 ['σ(m)/β', 'βσ(m)', 'βσ(−m)', 'Luôn 1'], 2,
                 'd softplus(−m)/dm=−σ(−m), rồi chain rule qua m=β[(a−aq)−(b−bq)].'),
            quiz('Actor=reference, nonidentical pair, β>0: loss và coefficient c?',
                 ['ln2 và β/2; parameter gradient có thể khác 0', '0 và 0', 'ln2 và luôn zero gradient', 'Không tính được'], 0,
                 'Reference equality cho margin 0, không xóa supervised preference signal.'),
            quiz('Đặt β=0 trực tiếp vào standard DPO loss tại finite parameters làm gì?',
                 ['Tự bỏ KL để học reward mạnh nhất', 'Giữ mọi gradient', 'Đổi thành SimPO', 'Loss ln2 không phụ thuộc θ; gradient bằng 0'], 3,
                 'Không đồng nhất phép thế β=0 với giới hạn của optimized policy khi β→0+.'),
            quiz('β lớn hơn có bảo đảm mọi gradient coefficient nhỏ hơn tại cùng checkpoint không?',
                 ['Có trong mọi case', 'Không; c=βσ(−βδ), và ở δ=0 thì c=β/2', 'Chỉ cần cùng dataset là có', 'β không xuất hiện trong loss'], 1,
                 'Optimum regularization và local gradient sensitivity là hai câu hỏi khác nhau.')],
        'studio': ['Giải thích loss ln2 và gradient khác 0 ở initialization bằng đồ thị logistic.',
                   'Suy derivatives/curvature theo m và δ; tính ba β cho fixed δ=3.',
                   'Viết log-reading guide tách margin, coefficient, parameter gradient và held-out quality.'],
    },
    'dpo-contracts': {
        'num': 'DP3', 'short': 'Pair Log-Probs & Reference Contract',
        'title': 'DPO từ Pair tới Tensor: Sequence Scores, Shifting, Length, Adapters & Cache',
        'lede': 'Theo một completion event qua actor/reference scoring trước khi nối bốn log-probs vào loss.',
        'learn': ['Dựng targets/masks có shared prefix, EOS và padding.',
                  'Tính pair margin từ selected probabilities và phân tích sum/mean khác nhau.',
                  'Phát hiện label/event mismatch do truncation hoặc prompt serialization.',
                  'Đặc tả reference qua adapter/cache và phân biệt source pin với runtime verification.'],
        'pre': 'DP1/DP2; B2; KD4 có causal indexing và eval/no_grad.',
        'next': 'S6 GPU lab đã ghi scope; FW3 source walkthrough; DP5 loss branches/metrics.',
        'lab': 'pair_scoring_contract.py', 'refs': ['dpo', 'trl_source', 'trl_config', 'trl_docs'],
        'summary': ['Bốn scores phải mô tả cùng pair events dưới cùng conditioning/scoring contract.',
                    'Shared summands có thể khử trong gap, nhưng shared input history vẫn cần giữ.',
                    'Tắt adapter và cache reference chỉ đúng khi khôi phục đúng q đã chọn.'],
        'quiz': [
            quiz('[BOS,Q,H,A,EOS,PAD], prompt BOS,Q: completion mask trên targets đã shift?',
                 ['[1,1,1,1,1]', '[0,0,1,1,1]', '[1,0,0,1,0]', '[0,1,1,1,0]'], 3,
                 'Targets là [Q,H,A,EOS,PAD]; H/A/EOS là actions, Q/PAD bị mask.'),
            quiz('Shared H có summands giống nhau trong chosen/rejected. Có thể suy gì?',
                 ['Xóa H khỏi input mà không đổi gì', 'Summands có thể khử trong pair gap; H vẫn thuộc history khi chấm suffix', 'Mọi suffix normalizers đều khử', 'Không cần log-softmax'], 1,
                 'Sau branch, conditionals thuộc histories khác nhau; arithmetic cancellation không xóa context.'),
            quiz('Chosen log-ratio tổng 1,5 trên 3 tokens; rejected 1 trên 1 token: sum-gap và mean-score-gap?',
                 ['+0,5 và −0,5', 'Cả hai +0,5', '−0,5 và +0,5', 'Cả hai 0'], 0,
                 'Mean trước comparison đổi score/objective khi lengths khác nhau.'),
            quiz('Đổi β nhưng raw reference weights/input/masks/mode giữ nguyên: raw q-score cache?',
                 ['Luôn phải train lại reference', 'Tự biến thành actor cache', 'Có thể vẫn hợp lệ; β áp ở loss, nhưng mọi cache-key conditions vẫn phải đúng', 'Có thể bỏ reference identity'], 2,
                 'Reference log-probs và β-scaled margins là hai artifacts khác nhau.')],
        'studio': ['Vẽ pair contract từ text roles tới shifted targets, mask và four sequence scores.',
                   'Tính margin 0,1ln(16/7), rồi đổi actual-length normalization để giải thích score semantics.',
                   'Nộp reference/cache provenance và đọc đúng adapter/loss branch ở source pin.'],
    },
    'dpo-coverage': {
        'num': 'DP4', 'short': 'Offline Coverage & Identifiability',
        'title': 'Giới hạn DPO Offline: Comparison Graph, Unseen Mass, Support & Separable Labels',
        'lede': 'Dùng normalized distributions để thấy loss trên observed pairs ràng buộc điều gì và để ngỏ điều gì.',
        'learn': ['Phân tích connected components và các offsets/masses chưa được nhận dạng.',
                  'Tính hai policies có cùng pair loss nhưng utility rất khác trong fixture.',
                  'Phân biệt reference support với preference-data coverage.',
                  'Giải thích vì sao hard separable labels có thể không có finite empirical optimum.'],
        'pre': 'DP1/DP2; HF2 về score identifiability; HF5 về offline/iterative.',
        'next': 'DP5 về stochastic labels/evaluation; O1/O6 về offline coverage; HF7 về holdout.',
        'lab': 'offline_coverage.py', 'refs': ['dpo', 'ipo'],
        'summary': ['Observed margins xác định ratios trên graph, chưa kiểm định utility hoặc unseen mass.',
                    'β>0 trong empirical DPO margin không tự giải mọi separability/coverage problem.',
                    'Inductive generalization có thể hữu ích; cần bằng chứng độc lập ngoài train pair loss.'],
        'quiz': [
            quiz('Uniform q, β=1, chỉ quan sát A>B; πt=[2t;t;1−3t]. Pair margin/loss thay theo t thế nào?',
                 ['Luôn đổi cùng generation quality', 'Không đổi: ln2 và ln(3/2)', 'Luôn 0', 'Không chuẩn hóa được'], 1,
                 'A/B odds luôn 2; mass của unobserved C vẫn có thể thay rất lớn.'),
            quiz('Comparison graph có hai disconnected components. Internal comparisons tự xác định mass giữa components không?',
                 ['Có chỉ cần normalize', 'Có nếu gọi tên DPO', 'Có vì reference frozen', 'Không; cần assumptions/constraints hoặc additional comparisons'], 3,
                 'Within-component score differences không xác định relative offsets giữa components.'),
            quiz('Tại sao hard pair A>B lặp lại có thể có margin tăng không giới hạn dù β>0?',
                 ['Logistic empirical loss giảm về 0 khi fit separable labels bằng gap→∞', 'Vì reference luôn bằng 0', 'Vì β không có trong margin', 'Vì mọi task reward vô hạn'], 0,
                 'Estimated reward gap không cố định finite như reward-to-policy theorem ở DP1.'),
            quiz('q dương trên một completion có đồng nghĩa dataset đã có đủ preference supervision cho nó không?',
                 ['Có', 'Chỉ cần softmax', 'Không; distribution support và labeled-data coverage là hai vấn đề', 'Chỉ cần giảm β'], 2,
                 'Flooring q hoặc clipping probabilities không tạo labels chưa được thu thập.')],
        'studio': ['Giải thích comparison connectivity, reference support và data coverage bằng ba đối tượng khác nhau.',
                   'Tính family πt với utility [1,0,−1], rồi thêm edge B/C để suy ratio constraint mới.',
                   'Thiết kế acquisition/evaluation để phát hiện unseen failures và báo cả cost/inductive assumptions.'],
    },
    'dpo-noise-evaluation': {
        'num': 'DP5', 'short': 'Soft Labels · Noise · Evaluation',
        'title': 'DPO với Nhãn Bất đồng: Soft Targets, Noise Correction, Cycles & Evaluation',
        'lede': 'Chọn likelihood hợp dữ liệu và tách fit của pair classifier khỏi quality của policy được sinh.',
        'learn': ['Suy repeated-pair optimum và chuyển preference odds sang policy odds với q/β.',
                  'Phân biệt soft-label smoothing, noisy-label likelihood và corrected risk.',
                  'Nêu giới hạn scalar Bradley–Terry khi preference probabilities có cycle.',
                  'Đọc strict pair accuracy/ties và dựng evaluation ba tầng.'],
        'pre': 'HF1/HF2/HF7; DP1/DP2/DP4; probability/logistic likelihood.',
        'next': 'S6 variants; HF7 capstone; FW3/source pins để đối chiếu code/config.',
        'lab': 'noise_preferences.py', 'refs': ['dpo', 'robust', 'trl_source'],
        'summary': ['Soft-label target và giả định label-flip channel là hai mô hình khác nhau.',
                    'Unbiased corrected loss cần đúng noise assumptions; một sample corrected loss có thể âm.',
                    'Pair fit, generation preference và task/retention quality cần các bằng chứng riêng.'],
        'quiz': [
            quiz('Một pair A/B được chấm 3 wins/1 loss: unconstrained fitted DPO margin với BT likelihood?',
                 ['0,75', '1', 'ln3', 'Luôn ∞'], 2,
                 'σ(m*)=3/4; generation odds còn nhân reference odds và exponent 1/β.'),
            quiz('Clean preference p=0,8, symmetric flip ε=0,1: observed preference rate?',
                 ['0,74', '0,8', '0,9', '0,5'], 0,
                 'pobs=ε+(1−2ε)p=0,1+0,8×0,8. Không suy clean p nếu thiếu noise assumptions/data.'),
            quiz('Corrected risk với known symmetric ε khác soft-label smoothing ở đâu?',
                 ['Luôn cùng objective', 'Không cần biết noise model', 'Chỉ đổi tên tham số', 'Dùng difference có negative term/1−2ε; smoothing là positive weighted BCE target'], 3,
                 'Correction expectation cần đúng ε/flip assumptions và có thể có sample loss âm; smoothing không tự khử noise.'),
            quiz('A>B, B>C, C>A đều probability 0,8: scalar BT scores fit chính xác cả ba được không?',
                 ['Có chỉ cần tăng learning rate', 'Không; score gaps quanh vòng phải sum 0 nhưng ba yêu cầu sum 3ln4', 'Có nếu bỏ reference', 'Chỉ cần thêm một epoch'], 1,
                 'Likelihood tính được nhưng có misspecification; cần hiểu aggregation/rubric thay vì chỉ đổ lỗi optimizer.')],
        'studio': ['Giải thích hai data-generating stories có cùng observed rate nhưng clean preferences khác nhau.',
                   'Suy repeated-pair optimum, corrected-risk identity và cyclic log-odds contradiction.',
                   'Nộp evaluation plan có pair fit, generation holdout, retention/tasks, tie/abstain rules và source split.'],
    },
}

def new_lessons():
    sections = {}
    for filename in ['objective_gradients.md', 'contracts_coverage.md', 'noise_evaluation.md']:
        part = read_sections(filename, directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate DPO prose ID')
        sections.update(part)
    if set(sections) != set(METADATA):
        raise ValueError('DPO prose/metadata ID mismatch')
    output = []
    for lesson_id, m in METADATA.items():
        blocks = [{'t': 'meaning', 'why': m['lede'], 'learn': m['learn'], 'pre': m['pre'], 'next': m['next']}, *deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t': 'code', 'title': m['num'] + ' · Lab CPU trên tập hữu hạn', 'lang': 'Python · standard library',
             'prompt': '<p>Tự suy công thức và dự đoán output trước khi mở reference. Đổi một assumption rồi giải thích kết luận nào còn đúng.</p>',
             'solution': (LAB_DIR / m['lab']).read_text(encoding='utf-8'),
             'explain': 'Các finite sums và analytic gradients phục vụ học cơ chế. Lab chưa được thực thi trong đợt cập nhật này; không là output training hoặc trainer hoàn chỉnh.'},
            {'t': 'summary', 'items': m['summary']},
            {'t': 'reflist', 'title': 'Nguồn gốc và phạm vi', 'items': [{'t': SOURCES[k][0], 'u': SOURCES[k][1]} for k in m['refs']]},
            {'t': 'quiz', 'qs': m['quiz']},
        ])
        output.append({k: m[k] for k in ['num', 'short', 'title', 'lede']} |
                      {'id': lesson_id, 'group': GROUP, 'studioPrompts': m['studio'], 'blocks': blocks})
    return output


def curriculum_data():
    videos = json.loads((REPO_ROOT / 'curriculum_data/rlvr_v5/nathan_lambert_videos.json').read_text(encoding='utf-8'))
    mapping = json.loads((DATA_DIR / 'video_mapping.json').read_text(encoding='utf-8'))
    expansions = {lesson_id: video_blocks(entries, videos['videos']) for lesson_id, entries in mapping.items()}
    path = '[DP1](lesson:dpo-objective) → [DP2](lesson:dpo-gradients) → [DP3](lesson:dpo-contracts) → [DP4](lesson:dpo-coverage) → [DP5](lesson:dpo-noise-evaluation)'
    messages = {
        'roadmap': 'Nhánh nền tảng DPO: ' + path + '. HF2/HF3 cung cấp preference/KL background; S6 là bài tổng quan và lab GPU có scope riêng.',
        'resources': 'Lộ trình DPO bổ sung: ' + path + '. Có finite derivations, lab, quiz và pinned TRL source; không coi margin/implicit reward là quality certification.',
        'sys-dpo': 'Cụm ' + path + ' nối derivation tới gradient, scoring contract, data identifiability và noise/evaluation. DP3 đọc nhánh reference/loss từ TRL source pin thay vì suy mọi phiên bản có cùng behavior.',
        'b-reward': '[DP1](lesson:dpo-objective) chuyển Bradley–Terry reward differences thành policy/reference pair likelihood; [DP5](lesson:dpo-noise-evaluation) phân biệt smoothing với noise correction cho DPO.',
        'hf-reward': '[DP1](lesson:dpo-objective) nối reward equivalence với normalized policy; [DP4](lesson:dpo-coverage) tính component-mass invariance; [DP5](lesson:dpo-noise-evaluation) áp soft labels/noise/cycles vào DPO.',
        'hf-objective': '[DP1](lesson:dpo-objective) đi từ optimum đã suy ở HF3 tới inverse reward map và BT cancellation; [DP2](lesson:dpo-gradients) tách β của optimum khỏi β trong checkpoint gradient.',
        'hf-selection': '[DP4](lesson:dpo-coverage) xây hai normalized policies có cùng observed DPO loss nhưng unseen mass/utility khác; [DP5](lesson:dpo-noise-evaluation) nối pair fit tới generation/evaluation protocol.',
        'hf-data': '[DP3](lesson:dpo-contracts) theo một preference pair qua tokenization/masks/truncation; [DP5](lesson:dpo-noise-evaluation) suy repeated-pair weighting và các assumptions của label-noise models.',
        'hf-evaluation': '[DP5](lesson:dpo-noise-evaluation) tách strict implicit-pair accuracy, preference probability, generation wins và task/retention checks. Tie rules và nguồn pair holdout thuộc estimand.',
        'b-sft': '[DP3](lesson:dpo-contracts) giải vì sao sequence sums trong standard DPO không tự thay được bằng mean token scores quen thuộc từ một SFT reduction; β và reference contract cũng phải ghi rõ.',
        'fw-post': '[DP3](lesson:dpo-contracts) và [DP5](lesson:dpo-noise-evaluation) có source pin TRL cho reference adapters, masks/sequence scores và loss branches; việc đọc source không thay cho runtime validation.',
    }
    for lesson_id, message in messages.items():
        expansions.setdefault(lesson_id, []).append({'t': 'p', 'x': inline(message)})
    expansions['sys-dpo'].append({'t': 'reflist', 'title': 'Nguồn đọc cho nền tảng DPO và implementation đã ghim',
                                 'items': [{'t': SOURCES[k][0], 'u': SOURCES[k][1]} for k in ['dpo', 'ipo', 'robust', 'trl_source']]})
    return {'new_lessons': new_lessons(), 'expansions': expansions,
            'corrections': json.loads((DATA_DIR / 'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date': '2026-12-03', 'runtime_validation': 'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('DPO lessons already registered')
    insertion = next(i for i,l in enumerate(output) if l['id']=='sys-dpo')
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {l['id']:l for l in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key]!=change['old']:
            raise ValueError('Stale DPO correction: '+change['lesson_id'])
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


def dpo_html(text):
    if MARKER in text:
        return text
    # The fixed-score beta widget must not imply that it runs policy optimization.
    visual_changes = json.loads((DATA_DIR / 'visual_corrections.json').read_text(encoding='utf-8'))
    for change in visual_changes:
        if text.count(change['old']) != 1:
            raise ValueError('Stale DPO visualization correction')
        text = text.replace(change['old'], change['new'], 1)
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst DPO_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=DPO_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate DPO lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='sys-dpo');
  if(insertion<0)throw new Error('Missing DPO insertion anchor');
  LESSONS.splice(insertion,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('DPO correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale DPO correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('DPO expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for DPO foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
