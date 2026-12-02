"""PPO/GRPO mathematical foundations; importing never executes educational labs."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections
from rlvr_curriculum_v5 import video_blocks

DATA_DIR = REPO_ROOT / 'curriculum_data/ppo_grpo_v5'
LAB_DIR = REPO_ROOT / 'labs/ppo_grpo_v5'
MARKER = '/* PPO and GRPO foundations · v5 · 2026-12-03 */'
GROUP = 'Policy Optimization · Nền tảng PPO & GRPO'
SOURCES = {
    'trpo': ('Schulman et al. · TRPO, performance difference và local surrogate', 'https://arxiv.org/pdf/1502.05477'),
    'ppo': ('Schulman et al. · PPO, §2–5, clipping và KL penalty', 'https://arxiv.org/pdf/1707.06347v2'),
    'grpo': ('Shao et al. · DeepSeekMath, §4.1–4.2 và Eq.3–4', 'https://arxiv.org/html/2402.03300v3'),
    'dr': ('Liu et al. · Dr. GRPO, length/std weighting và giới hạn phân tích', 'https://arxiv.org/html/2503.20783v2'),
    'spinup': ('OpenAI Spinning Up · PPO-Clip/Penalty và early stopping', 'https://spinningup.openai.com/en/latest/algorithms/ppo.html'),
    'ddp': ('PyTorch 2.15 · DDP design và gradient reduction', 'https://docs.pytorch.org/docs/2.15/notes/ddp.html'),
}

METADATA = {
    'pg-surrogate': {
        'num': 'PG1', 'short': 'Return → PPO Surrogate',
        'title': 'Từ Expected Return tới PPO Surrogate: Performance Difference, Occupancy & Local Gradient',
        'lede': 'Suy vì sao action ratios tạo một surrogate tiếp xúc bậc nhất với return, nhưng không tự hiệu chỉnh mọi state distribution.',
        'learn': ['Suy finite-horizon performance-difference identity bằng telescoping.',
                  'Phân biệt occupancy mới với occupancy frozen trong local surrogate.',
                  'Tính cây hai bước có surrogate tăng nhưng return giảm.',
                  'Nêu điều kiện support và tách action/prefix/trajectory ratios.'],
        'pre': 'R2/R3, B7; R14 có thể đọc để đối chiếu OPE.',
        'next': 'PG2 về clipping; R4 là phần giới thiệu PPO; MR2/KD2 về occupancy của distillation.',
        'lab': 'surrogate_tree.py', 'refs': ['trpo', 'ppo'],
        'summary': ['Local surrogate đóng băng state distribution cũ, chưa phải return mới ở mọi khoảng cách.',
                    'Tangency tại old policy cần exact/population assumptions; estimates và clipping thêm các xấp xỉ.',
                    'Action ratio ở một prefix chưa hiệu chỉnh xác suất đi tới prefix ấy.'],
        'quiz': [
            quiz('Cây Go/Success: old x=u=1/2; new x=0,9,u=0,2. Return và local surrogate có cộng mốc?',
                 ['0,18 và 0,30', 'Cả hai 0,18', '0,30 và 0,18', 'Cả hai 0,25'], 0,
                 'J=xu; Lold=(x+u)/2−1/4. Đổi occupancy có thể làm hai mức cải thiện khác dấu.'),
            quiz('Một action ratio ở state từ μ tự sửa yếu tố nào?',
                 ['Mọi future state occupancy', 'Reward của task', 'Action weights có điều kiện ở state đó', 'Tất cả support bị thiếu'], 2,
                 'State distribution vẫn từ rollout μ; prefix/trajectory ratios là các construction khác.'),
            quiz('Khi nào local surrogate có cùng gradient với return tại old policy trong phép suy của bài?',
                 ['Mọi actor ở mọi khoảng cách', 'Chỉ cần gọi tên PPO', 'Luôn đúng với mọi normalized advantage', 'Tại old policy với exact advantages và assumptions population/regularity đã nêu'], 3,
                 'Expected old advantage bằng 0 theo old actions, làm occupancy derivative term triệt tiêu ở điểm đó.'),
            quiz('μ không bao giờ sinh một action mà π gán probability dương. Cách hiểu đúng?',
                 ['Cứ chia cho epsilon là khôi phục dữ liệu', 'Thiếu support; IS từ dữ liệu ấy không tự xác định được contribution cần', 'Clip tự tạo coverage', 'Không cần behavior log-probs'], 1,
                 'Sửa denominator số học không tạo các outcomes chưa được logging policy bao phủ.')],
        'studio': ['Giải thích hai state distributions trong performance-difference identity và surrogate.',
                   'Tự suy tree identity J−L=(x−1/2)(u−1/2), rồi tìm một case lệch dấu cải thiện.',
                   'Đặc tả population objective và từng bước approximation của một PPO batch.'],
    },
    'pg-clipping': {
        'num': 'PG2', 'short': 'Clipping · Baseline · Update',
        'title': 'PPO Clipping từ Gradient tới Vòng cập nhật: Plateau, Baselines & Diagnostics',
        'lede': 'Đọc clip theo đúng tọa độ đạo hàm, thời điểm actor đổi weights và đại lượng dashboard đang đo.',
        'learn': ['Suy derivative theo ratio và log-ratio trên từng miền trơn.',
                  'Giải thích plateau không tạo hard ratio/KL bound.',
                  'Phân tích baseline invariance bị phá bởi clipping ở xa old policy.',
                  'Phân biệt rollout cycle, epoch, minibatch, accumulation và optimizer step.'],
        'pre': 'R4 có công thức/bốn case; PG1; HF4 là ví dụ RLHF token batch.',
        'next': 'PG4 về KL value/gradient; PG5 về reductions và accumulation.',
        'lab': 'clipping_geometry.py', 'refs': ['ppo', 'spinup'],
        'summary': ['Derivative theo log-ratio là ρA ở miền chưa phẳng, không phải luôn A.',
                    'Clipping là lower bound của unclipped surrogate cùng batch, không tự là bound của true return.',
                    'Một epoch có thể gồm nhiều optimizer steps; clip fraction cần định nghĩa rõ.'],
        'quiz': [
            quiz('A=−1, ratio=1,3, ε=0,2: đạo hàm maximizing surrogate theo log-ratio?',
                 ['0', '−1', '−1,3', '+1,3'], 2, 'Term chưa phẳng; chain rule cho ρA. Theo ratio thì derivative là −1.'),
            quiz('Đúng một full-batch optimizer step, actor=old trước step, mọi điều kiện scoring khớp: kết luận nào?',
                 ['Clip chưa phẳng tại lần backward đó; ratio sau step vẫn có thể vượt biên', 'Mọi gradient đều bằng 0', 'KL sau step buộc nhỏ hơn ε', 'Một epoch luôn có đúng một step'], 0,
                 'Ratio=1 có derivative khác 0 khi A khác 0; phải phân biệt trước và sau update.'),
            quiz('Ratios [0,7;1,3], advantages [+1;−1], ε=0,2: outside fraction và flat-by-clip fraction?',
                 ['0 và 1', '1 và 1', '0 và 0', '1 và 0'], 3, 'Cả hai ratios ngoài interval nhưng đều lệch theo hướng bất lợi nên min không làm phẳng.'),
            quiz('Action-independent baseline giữ gradient của mọi clipped surrogate bất biến ở xa old policy không?',
                 ['Có, không cần điều kiện', 'Không; đổi baseline có thể đổi dấu A và clipping branch', 'Chỉ cần đặt b=V là luôn đúng', 'Clipping không dùng advantage'], 1,
                 'Baseline score identity cơ bản không tự đi qua phép min/clip; bandit của bài cho phản ví dụ.')],
        'studio': ['Giải thích plateau của objective và hard bound của probabilities là hai điều khác nhau.',
                   'Suy hai derivatives của từng clip case và baseline counterexample tại p0=0,7.',
                   'Vẽ schedule có minibatches/accumulation; định nghĩa ngoài dải, flat fraction và old-policy KL.'],
    },
    'pg-group-statistics': {
        'num': 'PG3', 'short': 'GRPO · Baselines & Group Std',
        'title': 'Nền toán Group-Relative Advantages: Optimal Baseline, RLOO, Random Std & Zero Groups',
        'lede': 'Tính expectation và variance trên nhóm hữu hạn để hiểu GRPO giữ điều gì và thay đổi điều gì.',
        'learn': ['Suy scalar baseline giảm tổng variance và phân biệt nó với Vπ.',
                  'Suy hệ số self-inclusion (G−1)/G và leave-one-out với assumptions iid.',
                  'Liệt kê G=2 để thấy standardized update không chỉ scale raw reward gradient.',
                  'Xử lý std convention, singleton/constant group và chi phí nhóm có tương phản.'],
        'pre': 'R3/R4; GRPO là bài giới thiệu; VR4 đã có RLOO/GRPO taxonomy.',
        'next': 'U1 về Dr. GRPO; PG5 về length/prompt weighting; VR5 về filtering.',
        'lab': 'group_statistics.py', 'refs': ['grpo', 'dr'],
        'summary': ['Baseline hợp lệ về expectation không đồng nghĩa variance-optimal hoặc critic vô ích.',
                    'Chia std ngẫu nhiên có thể đổi relative gradient, không chỉ thêm một global learning-rate scale.',
                    'Zero centered reward signal cần xử lý 0/0; KL/auxiliary terms vẫn có thể tác động.'],
        'quiz': [
            quiz('Bernoulli p=0,2, reward 1 khi đúng, score theo logit: scalar variance-optimal baseline?',
                 ['Luôn V=0,2', '0', 'Không tồn tại', '0,8'], 3,
                 'b*=E[R s²]/E[s²]=1−p trong fixture; cả hai sampled gradients khi đó bằng 0,16.'),
            quiz('G=4 iid responses cùng prompt, chỉ centered mean, chưa std/length/clip: expected score gradient so với raw reward?',
                 ['Gấp 4', 'Bằng 3/4', 'Bằng 0 trong mọi nhóm', 'Gấp 4/3'], 1,
                 'Self-inclusion tạo hệ số (G−1)/G; LOO nhân lại G/(G−1) dưới assumptions đã nêu.'),
            quiz('Uniform ba actions, rewards [0;1;10], G=2 population-std: expected standardized logits gradient của action giữa?',
                 ['0, trong khi raw gradient là −8/9', 'Luôn −8/9', 'Luôn 1', 'Không thể liệt kê'], 0,
                 'Standardization biến hai rewards khác nhau thành so sánh dấu, làm action ở giữa cân win/loss.'),
            quiz('Binary success s=1/2, G=4 iid: probability có cả rewards 0 và 1 trong nhóm?',
                 ['1/2', '1', '7/8', '1/8'], 2,
                 '1−s^G−(1−s)^G=1−1/16−1/16. Đó không phải tỷ lệ miễn phí về compute.')],
        'studio': ['Giải thích baseline expectation, variance và bootstrap critic là ba vai trò khác nhau.',
                   'Suy b* và liệt kê chín ordered pairs để đối chiếu raw/centered/LOO/standardized gradients.',
                   'Viết group contract có independence, reward components, std/epsilon, singleton và filtering cost.'],
    },
    'pg-kl-gradients': {
        'num': 'PG4', 'short': 'KL Value ≠ KL Gradient',
        'title': 'KL trong PPO/GRPO: k1/k2/k3, Sampling Distribution & Computational Graph',
        'lede': 'Một estimator không lệch cho giá trị KL không tự xác định gradient sau khi token sampling đã đóng băng.',
        'learn': ['Suy giá trị k1/k2/k3 và điều kiện common positive support.',
                  'So exact reverse-KL gradient với direct backward trên frozen sampled k3.',
                  'Suy fixed-prefix importance-weighted k3 với cả hai đường đạo hàm.',
                  'Phân biệt old-policy diagnostic KL với current-to-reference penalty.'],
        'pre': 'F2/F3, B7; HF3 và KD2 giúp đối chiếu objective/score gradient.',
        'next': 'GRPO Eq.3–4, HF4 về KL-in-reward, U3 về behavior mismatch.',
        'lab': 'kl_value_gradients.py', 'refs': ['grpo', 'ppo'],
        'summary': ['Unbiased value cần đúng distribution và support; nó chưa là unbiased gradient từ graph tùy ý.',
                    'Direct-k3 frozen-sample gradient theo logits có expectation p−q khi samples từ p, khác reverse KL nói chung.',
                    'Importance weighting/stop-gradient và prefix occupancy phải được ghi riêng.'],
        'quiz': [
            quiz('k3 không lệch cho D(p||q) tại fixed prefix dưới điều kiện nào của bài?',
                 ['Mẫu từ bất kỳ policy nào', 'Đúng samples từ p, p/q chuẩn hóa và common positive support', 'Chỉ cần k3 không âm', 'Chỉ cần reference frozen'], 1,
                 'Ep[q/p]=1 là bước then chốt; detach graph là câu hỏi khác.'),
            quiz('p=[0,5;0,5],q=[0,8;0,2]: direct-k3 trên frozen samples từ p và exact reverse-KL gradient coordinate đầu?',
                 ['Cả hai 0', 'Cả hai −0,3', '−0,3466 và −0,3', '−0,3 và khoảng −0,3466'], 3,
                 'Direct expectation là p−q; full reverse KL gồm derivative của distribution lấy mẫu.'),
            quiz('Eμ[(pθ/μ)k3θ] tại fixed prefix: graph nào cho gradient reverse KL trong phép suy của bài?',
                 ['Đạo hàm cả weight và k3, μ/q frozen và support đủ', 'Tùy ý detach mọi thứ', 'Chỉ đổi tên tensor thành KL', 'Clip mọi ratio về 1'], 0,
                 'Hai đường có hệ số k3+1−q/p=log(p/q); vẫn chưa sửa sequence occupancy.'),
            quiz('Actions từ μ; d=logp−logμ. k3 để đo D(μ||p) là gì?',
                 ['exp(−d)−1+d theo mọi sampling distribution', 'd² chính xác trong mọi setting', 'exp(d)−1−d', 'Luôn d'], 2,
                 'Numerator p/μ có expectation 1 dưới μ. Cần ghi cả chiều KL và distribution lấy mẫu.')],
        'studio': ['Giải thích vì sao bằng nhau về expected loss values chưa cho cùng frozen-sample backward.',
                   'Suy direct-k3, exact reverse KL và cả hai đường của weighted-k3 trên hai actions.',
                   'Lập bảng numerator/denominator, sample source, graph/detach, direction và reduction cho một KL term.'],
    },
    'pg-weighting': {
        'num': 'PG5', 'short': 'Token · Prompt · Batch Weights',
        'title': 'Loss PPO/GRPO từ Sequence tới Minibatch: Length Weighting, Groups & Distributed Reduction',
        'lede': 'Giữ đúng đơn vị objective khi độ dài, số responses mỗi prompt và cách chia batch thay đổi.',
        'learn': ['Tính response mean, global token mean, sequence sum và fixed-budget scale.',
                  'Suy vì sao length-dependent weighting phá phép triệt tiêu baseline cơ bản.',
                  'Phân tích prompt weighting khi G thay đổi và group statistics khi split.',
                  'Dựng global denominator đúng với gradient averaging/accumulation đã định.'],
        'pre': 'R3/R4, PG2/PG3; HF4 có tensor batch, VR5/U1 giới thiệu normalization.',
        'next': 'FW3 source walkthrough; KD4 scoring/masks; MR3 accounting và staleness.',
        'lab': 'reduction_weights.py', 'refs': ['ppo', 'grpo', 'dr', 'ddp'],
        'summary': ['Actual response length là biến ngẫu nhiên theo action; chia nó không chỉ là scale số học cố định.',
                    'Mean local means không tự bằng global token mean khi counts khác nhau.',
                    'Group ID, denominator, behavior version và optimizer-step schedule đều thuộc đặc tả update.'],
        'quiz': [
            quiz('Loss rows [2] và [0,0,0]: response mean và global token mean?',
                 ['Cả hai 1', '0,5 và 1', '1 và 0,5', 'Cả hai 0,5'], 2,
                 'Response mean=(2+0)/2; token mean=2/4.'),
            quiz('Bandit complete responses dài 1/2, rewards 1/0, p=1/2, baseline=1/2: actual-length-normalized score expectation?',
                 ['1/4 như raw reward trong mọi setting', '3/16, khác raw gradient 1/4', '0', '1'], 1,
                 'Length weighting làm effective baseline phụ thuộc response, nên score-expectation không tự triệt tiêu.'),
            quiz('Hai ranks: S=[2,0], valid counts=[1,3]. Global token mean?',
                 ['1', '2', '0', '0,5'], 3,
                 'Cộng numerators rồi chia tổng counts; mean hai rank means là 1 và khác mục tiêu này.'),
            quiz('Muốn giữ đúng advantages của một GRPO group khi chia minibatch, cần làm gì?',
                 ['Tính statistics trên đúng group members rồi giữ quy ước khi split', 'Standardize mỗi mảnh tùy ý', 'Bỏ group IDs', 'Chỉ cần cùng tên thuật toán'], 0,
                 'Split trước rồi standardize riêng đổi baseline/std và do đó đổi update.')],
        'studio': ['Giải thích đơn vị được lấy mean và vì sao nó chọn trọng số học khác nhau.',
                   'Tự tính reductions, length/baseline counterexample và rank-weighted objective.',
                   'Nộp batch contract có group members, masks, global denominator, behavior version và step schedule.'],
    },
}


def new_lessons():
    sections = {}
    for filename in ['surrogates_clipping.md', 'groups_kl.md', 'weighting_contracts.md']:
        part = read_sections(filename, directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate PPO/GRPO prose ID')
        sections.update(part)
    if set(sections) != set(METADATA):
        raise ValueError('PPO/GRPO prose/metadata ID mismatch')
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
    path = '[PG1](lesson:pg-surrogate) → [PG2](lesson:pg-clipping) → [PG3](lesson:pg-group-statistics) → [PG4](lesson:pg-kl-gradients) → [PG5](lesson:pg-weighting)'
    messages = {
        'roadmap': 'Nhánh nền tảng PPO/GRPO: ' + path + '. Đọc R3/R4 và phần GRPO như giới thiệu, dùng cụm PG để suy mục tiêu, estimator và implementation contract.',
        'resources': 'Lộ trình PPO/GRPO bổ sung: ' + path + '. Nguồn primary, ví dụ hữu hạn, lab và câu hỏi đều ghi rõ assumptions; R10/HF4 giữ phần GAE/batch RLHF.',
        'rl-pg': '[PG1](lesson:pg-surrogate) suy performance-difference identity và local surrogate; [PG3](lesson:pg-group-statistics) phân biệt baseline expectation với variance-optimal baseline.',
        'rl-ppo': '[PG1](lesson:pg-surrogate) giải vì sao surrogate chỉ tiếp xúc bậc nhất; [PG2](lesson:pg-clipping) có plateau/baseline counterexamples và update schedule; [PG4](lesson:pg-kl-gradients)/[PG5](lesson:pg-weighting) xử lý KL graph và reductions.',
        'grpo': 'Cụm ' + path + ' bổ sung các phép suy. PG3 liệt kê groups để thấy random std đổi gradient; PG4 tách k3 value khỏi backward; PG5 suy weighting theo response/prompt và batch split.',
        'g1-info': '[PG4](lesson:pg-kl-gradients) suy điều kiện lấy mẫu của k1/k2/k3 và chứng minh vì sao unbiased KL value chưa bảo đảm một backward tùy ý cho đúng gradient.',
        'hf-ppo': '[PG2](lesson:pg-clipping) phân biệt rollout cycle với optimizer steps; [PG4](lesson:pg-kl-gradients) so các KL computational graphs; [PG5](lesson:pg-weighting) suy global denominators và length/baseline interaction.',
        'vr-estimators': '[PG3](lesson:pg-group-statistics) mở rộng derivations đã có bằng variance-optimal baseline, exact G=2 rank example và mixed-group probability. [PG5](lesson:pg-weighting) nối group statistics tới batch contract.',
        'vr-systems': '[PG5](lesson:pg-weighting) suy response/token/prompt weights và distributed denominators; không coi mean local means là global token mean khi counts khác nhau.',
        'u-drgrpo': '[PG3](lesson:pg-group-statistics) có exact finite-group gradient, [PG5](lesson:pg-weighting) suy length/baseline counterexample. Bỏ std/actual-length weights không tự loại clipping, estimation hoặc optimizer errors.',
        'fw-post': '[PG2](lesson:pg-clipping) và [PG5](lesson:pg-weighting) cung cấp checklist đọc source theo optimizer steps, group membership, detach paths và global denominator; [PG4](lesson:pg-kl-gradients) giải KL value/gradient.',
    }
    for lesson_id, message in messages.items():
        expansions.setdefault(lesson_id, []).append({'t': 'p', 'x': inline(message)})
    return {'new_lessons': new_lessons(), 'expansions': expansions,
            'corrections': json.loads((DATA_DIR / 'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date': '2026-12-03', 'runtime_validation': 'NOT_RUN_AT_USER_REQUEST'}

def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('PPO/GRPO lessons already registered')
    insertion = next(i for i,l in enumerate(output) if l['id']=='grpo')
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {l['id']:l for l in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key]!=change['old']:
            raise ValueError('Stale PPO/GRPO correction: '+change['lesson_id'])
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


def ppo_grpo_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst PPO_GRPO_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=PPO_GRPO_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate PPO/GRPO lesson: '+lesson.id);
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
    if(!target)throw new Error('PPO/GRPO correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale PPO/GRPO correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('PPO/GRPO expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for PPO/GRPO foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
