"""Five foundation lessons for implementing and interpreting OPD/MOPD.

Authoring imports never execute the educational lab files.
"""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections
from rlvr_curriculum_v5 import video_blocks

DATA_DIR = REPO_ROOT / 'curriculum_data/distillation_v5'
LAB_DIR = REPO_ROOT / 'labs/distillation_v5'
MARKER = '/* Distillation foundations · v5 · 2026-12-02 */'
GROUP = 'Distillation · Nền tảng OPD & MOPD'
SOURCES = {
    'hinton': ('Hinton et al. · soft targets, temperature và gradient scale', 'https://arxiv.org/html/1503.02531v1'),
    'gkd': ('GKD · prefix source, divergence và detached sampling', 'https://arxiv.org/html/2306.13649v3'),
    'minillm': ('MiniLLM · sequence reverse KL, single-step và long-term gradients', 'https://arxiv.org/html/2306.08543v6'),
    'mopd': ('Ma et al. · MOPD, routing và top-k loss Eq.5', 'https://arxiv.org/html/2606.30406v1'),
    'tml': ('Thinking Machines Lab · OPD implementation và bối cảnh', 'https://thinkingmachines.ai/blog/on-policy-distillation/'),
    'torch_kl': ('PyTorch2.15 · KLDivLoss input/target và reduction', 'https://docs.pytorch.org/docs/2.15/generated/torch.nn.KLDivLoss.html'),
    'torch_grad': ('PyTorch2.15 · grad modes khác evaluation mode', 'https://docs.pytorch.org/docs/2.15/notes/autograd.html'),
    'hf_gpt2': ('Transformers · GPT-2 causal-LM label shifting', 'https://huggingface.co/docs/transformers/model_doc/gpt2'),
}

METADATA = {
 'kd-distributions': {
  'num':'KD1','short':'Soft Targets · CE · Temperature',
  'title':'Loss Distillation từ đầu: Hard/Soft Targets, Cross-Entropy, KL & Temperature',
  'lede':'Suy loss và gradient tại một prefix cố định trước khi đưa distillation vào rollout và nhiều teacher.',
  'learn':['Phân biệt completion target, token distribution và representation; nêu điều kiện common event space.',
           'Tính CE, teacher entropy và hai chiều KL trên cùng ví dụ.',
           'Suy gradient T(pT−qT), giải thích T² và giới hạn xấp xỉ temperature cao.',
           'Đọc log-space, offset và reduction của một implementation.'],
  'pre':'F2/F3, B7; B2 về tokenizer; MR1 có thể đọc như bản đồ.',
  'next':'KD2: giá trị và gradient; KD3: trộn teacher; MR14: logit gap objectives.',
  'lab':'soft_targets.py','refs':['hinton','gkd','torch_kl'],
  'summary':['CE và forward KL có cùng local gradient khi prefix/teacher cố định, chưa chắc cùng full occupancy gradient.',
             'T² giúp điều chỉnh scale, không làm gradient bất biến theo mọi temperature.',
             'Event space, log-space và reduction là một phần objective.'],
  'quiz':[
    quiz('q=[0,8;0,2], p=[0,5;0,5]: CE và forward KL xấp xỉ bao nhiêu?',
         ['0,1927 và 0,6931','Cả hai 0','0,6931 và 0,1927','Cả hai 0,6931'],2,'CE=ln2; trừ teacher entropy≈0,5004 để được KL≈0,1927.'),
    quiz('Gradient T² KL(qT||pT) theo student logits tại prefix cố định?',
         ['T(pT−qT)','T²(pT−qT)','qT−pT','Luôn giống gradient tại T=1'],0,'Đạo hàm logits/T đóng góp 1/T; softmax-CE cho pT−qT.'),
    quiz('KD temperature và rollout sampling temperature có bắt buộc là cùng đại lượng không?',
         ['Có trong mọi thuật toán','Không cần ghi cái nào','Chỉ cần ghi top-1','Không; một cái đổi loss distribution, một cái đổi sampling distribution'],3,'Có thể chọn khác nhau nhưng estimator phải xét đúng distribution lấy mẫu.'),
    quiz('Cộng cùng 7 vào mọi student logit làm gì?',
         ['Nhân probabilities với 7','Không đổi softmax; raw-logit MSE vẫn có thể đổi','Đổi vocabulary','Luôn giảm KL'],1,'Softmax bỏ common offset; không tự đồng nhất raw-logit MSE với KL.')],
  'studio':['Dùng một prefix để phân biệt hard labels, soft targets, CE và KL.',
            'Suy gradient T(pT−qT) và tính ví dụ T=1 rồi T=2 trước khi mở reference.',
            'Viết spec loss ghi event space, logits/log-probs, target temperature, sampling và reduction.']
 },
 'kd-estimators': {
  'num':'KD2','short':'OPD Gradient & Sparse Loss',
  'title':'Gradient OPD: Full-Vocab, Score Estimator, Stop-Gradient & Top-k MOPD',
  'lede':'Tách một loss value khỏi gradient mà computational graph thật sự tạo, kể cả khi chỉ dùng một token sample.',
  'learn':['Suy reverse-KL gradient theo logits và score expectation tại prefix cố định.',
           'Nhận diện sampled-logratio backward thiếu score và surrogate quên detach.',
           'Phân biệt local/sequence gradients và CE/KL khi occupancy phụ thuộc student.',
           'Tính generalized sparse KL khác normalized restricted KL của một subset.'],
  'pre':'KD1; F3/B7; R3/R4; MR2 về state distribution.',
  'next':'MR2: sequence occupancy; MR13: support fidelity; KD4: scoring contract.',
  'lab':'opd_estimators.py','refs':['gkd','minillm','mopd','tml'],
  'summary':['Sampled log-ratio là một estimator/value coefficient, không tự cung cấp đúng autodiff gradient.',
             'Detach, behavior snapshot, clipping và occupancy xác định surrogate đang tối ưu.',
             'Sparse generalized KL, partial sum và normalized restricted KL là ba mục tiêu khác nhau.'],
  'quiz':[
    quiz('Fixed prefix: gradient D=KL(p||q) theo logit j là gì?',
         ['Chỉ log(pj/qj)','pj−qj trong mọi trường hợp','Luôn bằng 0','pj(log(pj/qj)−D)'],3,'Từ đạo hàm theo probabilities rồi nhân Jacobian softmax.'),
    quiz('Sampled token đã detach; chỉ backward logp−logq có kỳ vọng gradient nào ở thời điểm sampling?',
         ['Luôn đúng reverse-KL gradient','E[∇logp]=0, thường khác gradient cần','Bằng forward KL','Bằng mọi sequence gradient'],1,'Phần đạo hàm của distribution lấy mẫu không tự đi qua token IDs rời rạc.'),
    quiz('Singleton S, p=[0,5;0,5], q=[0,8;0,2]: generalized sparse KL so với renormalized KL?',
         ['Khoảng 0,0650 so với 0','Cả hai 0,2231','Cả hai âm','Chắc chắn bằng nhau'],0,'Giữ probabilities gốc và các hạng−p+q khác với chuẩn hóa singleton thành [1].'),
    quiz('CE và conditional forward KL có cùng full gradient qua student prefix distribution trong mọi setting không?',
         ['Có vì teacher frozen','Có vì entropy không bao giờ đổi','Không; entropy teacher có thể đổi theo prefix student ghé thăm','Chỉ cần đổi tên loss'],2,'E_dθ H(qh) có thể phụ thuộc θ qua occupancy dù qh frozen tại mỗi h.')],
  'studio':['Giải thích ba thứ khác nhau: KL value, Monte Carlo estimate và gradient surrogate.',
            'Suy score expectation, so uniform/nonuniform fixtures và tính ba sparse objectives.',
            'Đặc tả estimator của một OPD batch: source, detach, refresh, support, clipping và reduction.']
 },
 'kd-mixtures': {
  'num':'KD3','short':'MOPD: Trộn Teacher thế nào?',
  'title':'Toán nền MOPD: Arithmetic/Geometric Pooling, Routing & Sequence Mixtures',
  'lede':'Chọn đúng target khi kết hợp nhiều teacher; cùng weights không làm mọi phép trộn tương đương.',
  'learn':['Suy arithmetic target từ weighted forward KL và geometric target từ weighted reverse KL.',
           'Phân biệt averaging logits, probabilities và losses.',
           'Phân tích common support và trường hợp product target không chuẩn hóa được.',
           'So fixed-teacher sequence mixture với fixed-weight token mixture và posterior routing.'],
  'pre':'KD1/KD2; F1/F2; MR4 là bản đồ routing/reliability.',
  'next':'MOPD Chương 6; MR3–MR6 về budget, reliability, optimizer và target design.',
  'lab':'teacher_mixtures.py','refs':['hinton','gkd','mopd'],
  'summary':['Weighted forward KL dẫn tới arithmetic mixture tại prefix cố định; reverse KL dẫn tới geometric pooling nếu support hợp lệ.',
             'Whole-sequence teacher mixture dùng posterior weights theo prefix, không luôn giữ initial weights.',
             'Routing unit, weights, target construction và query budget phải được đặc tả riêng.'],
  'quiz':[
    quiz('q1=[0,9;0,1], q2=[0,2;0,8], weights 1/2: arithmetic và normalized geometric targets?',
         ['Cả hai [0,55;0,45]','Cả hai [0,6;0,4]','[0,55;0,45] và [0,6;0,4]','Không chuẩn hóa được'],2,'Arithmetic lấy mean probabilities; geometric lấy sqrt coordinate products rồi normalize.'),
    quiz('Hai teachers [1;0] và [0;1], weights dương: geometric target?',
         ['Luôn [1/2;1/2]','Không có target chuẩn hóa hữu hạn vì common support rỗng','Luôn [1;0]','Chỉ cần thêm epoch'],1,'Product bằng 0 tại mọi action; smoothing sẽ thay target/objective.'),
    quiz('Teacher chỉ sinh AA hoặc BB. Chọn teacher 1 lần/response so với trộn 1/2 mỗi token?',
         ['Có thể khác: cách thứ hai còn tạo AB/BA','Luôn cùng joint distribution','Luôn chỉ tạo AA','Chỉ khác tên gọi'],0,'Token marginals/initial weights giống nhau chưa xác định cùng sequence dependence.'),
    quiz('Conditional next-token weights của whole-sequence mixture phụ thuộc gì sau prefix h?',
         ['Chỉ số token vocab','Luôn giữ weights ban đầu','Student gradient norm duy nhất','Posterior tỷ lệ prior weight nhân teacher likelihood của h'],3,'Bayes rule cập nhật teacher identity theo prefix; cần denominator dương.')],
  'studio':['Giải thích hard routing, token pooling và sequence teacher selection bằng cùng một teacher pool.',
            'Suy hai KL identities và tính targets 0,55/0,45 so với 0,6/0,4.',
            'Đề xuất routing comparison có support/temperature/query budget và posterior semantics rõ.']
 },
 'kd-contracts': {
  'num':'KD4','short':'Teacher Scoring & Data Contract',
  'title':'Từ Student Rollout tới Teacher Scores: Shifting, Masks, Snapshots & Cache',
  'lede':'Theo đúng action event qua teacher forcing, logits indexing và version metadata trước khi nối loss vào trainer.',
  'learn':['Dựng shifted inputs/targets/action masks có prompt, EOS và padding.',
           'Phân biệt selected-token access với full-vocab scoring và chi phí thật.',
           'Giải thích eval/no_grad, frozen Self, live/EMA targets và privileged context.',
           'Thiết kế teacher-cache key tách khỏi behavior-logprob provenance/staleness.'],
  'pre':'B2, R4/HF4; KD1/KD2; MR7/MR11 cho event space và teacher access.',
  'next':'FW3: implementation trace; MR12: privileged teachers; MR3: staleness.',
  'lab':'scoring_contract.py','refs':['gkd','mopd','torch_grad','hf_gpt2'],
  'summary':['Score chính action student dưới đúng prefix; EOS hợp lệ khác padding.',
             'Frozen target, evaluation mode, gradient mode và context là các quyết định khác nhau.',
             'Cache teacher target có thể hợp lệ qua actor updates, nhưng old log-probs vẫn gắn behavior version.'],
  'quiz':[
    quiz('[BOS,Q,A,EOS,PAD], prompt dài 2; targets sau shift và completion mask?',
         ['[Q,A,EOS,PAD] và [0,1,1,0]','[BOS,Q,A,EOS] và [1,1,1,1]','[A,EOS] và [0,0]','Không thể shift'],0,'Logit sau Q chấm A, sau A chấm EOS; prompt/PAD không thuộc completion loss.'),
    quiz('Teacher=live actor cùng weights,input,mode,distribution thì local matching KL tạo anchor về initialization không?',
         ['Có, luôn có lực kéo về checkpoint đầu','Có nếu đổi tên Self','Không; tại p=q, KL và local matching gradient bằng 0','Chỉ cần tăng learning rate'],2,'Frozen snapshot khác live self-copy; privileged context hoặc EMA cần đặc tả riêng.'),
    quiz('eval() và no_grad() có đồng nhất không?',
         ['Có','Không; evaluation behavior và autograd mode là hai trục','Chỉ eval tắt mọi gradient','no_grad tự đổi dropout mode'],1,'Đối chiếu official framework docs và recipe đang dùng.'),
    quiz('Actor đổi weights nhưng teacher/context/prefix không đổi: điều nào có thể vẫn hợp lệ?',
         ['Gắn old log-probs nhãn version mới','Gọi rollout cũ là on-policy mới','Bỏ tokenizer/template khỏi provenance','Teacher-target cache vẫn dùng được theo key đúng'],3,'Teacher target và behavior probabilities có điều kiện validity khác nhau.')],
  'studio':['Vẽ prediction position, target và mask của response có EOS/PAD trước khi viết indexing.',
            'Tính logq−logp cho A/EOS của fixture và giải thích sampled coefficient dương.',
            'Nộp scoring/cache contract có teacher context/version, student behavior version và target refresh rules.']
 },
 'kd-capacity': {
  'num':'KD5','short':'Capacity · Projection · Transfer',
  'title':'Giới hạn Distillation: Student Capacity, Projection & Bằng chứng Transfer',
  'lede':'Phân biệt không biểu diễn được target, không đủ coverage và chưa tối ưu được objective; đo transfer ngoài loss matching.',
  'learn':['Giải constrained family p(u) và tính hai KL projections khác nhau.',
           'Tách approximation, estimation/coverage và optimization mà không giả định decomposition sai.',
           'Giải thích vì sao multi-teacher không bảo đảm mọi capability được giữ.',
           'Thiết kế evaluation tách teacher matching, decoding, task quality và contribution.'],
  'pre':'KD1–KD3; B3 về generalization; MR8/MR9 giúp thiết kế đánh giá.',
  'next':'MR3–MR10: failure analysis và research project.',
  'lab':'capacity_projection.py','refs':['gkd','hinton','mopd','minillm'],
  'summary':['Một student family có thể có matching floor dù targets chính xác và optimizer lý tưởng.',
             'KL projection, task metric và decoding có thể xếp hạng policies khác nhau.',
             'MOPD transfer cần controls cho routing, capacity, budget, interference và retention.'],
  'quiz':[
    quiz('q=[0,8;0,1;0,1], p(u)=[u/2;u/2;1−u]: forward-KL projection?',
         ['Bằng q','[1/3;1/3;1/3]','[0,4249;0,4249;0,1502]','[0,45;0,45;0,1]'],3,'u=0,9 từ đạo hàm −0,9/u+0,1/(1−u)=0.'),
    quiz('Student không thể phân biệt hai prompts có targets đối nghịch. Thêm teacher có tự bảo đảm khớp cả hai không?',
         ['Có, nhiều teacher luôn đủ','Không; còn giới hạn thông tin/family và shared optimization','Chỉ cần đổi tên loss','Luôn do verifier sai'],1,'Cần kiểm capacity/conditioning và các nguồn lỗi khác trước khi quy về router.'),
    quiz('Task đúng là C, metric single-sample probability. pR(C)≈0,1502 còn q(C)=0,1 chứng minh gì?',
         ['Student luôn thông minh hơn','Reverse KL luôn tốt hơn','Một task metric không có universal teacher ceiling; kết luận chỉ cho fixture/metric này','Mọi greedy metric cũng tăng'],2,'Greedy decoding của ví dụ vẫn không chọn C; đừng đổi metric khi diễn giải.'),
    quiz('Train và validation KL plateau đủ chứng minh lỗi do capacity chưa?',
         ['Chưa; optimization, inconsistent targets hoặc coverage cũng cần phân biệt','Đủ trong mọi model','Chắc chắn chỉ do learning rate','Không cần baseline'],0,'Cần ablations/mechanism measurements, không suy một nguyên nhân duy nhất từ curve.')],
  'studio':['Giải thích ba nguồn lỗi bằng một constrained-family example và một query-coverage example.',
            'Suy pF và pR, rồi chọn hai task/decoding metrics khiến cách đọc kết quả khác nhau.',
            'Thiết kế transfer matrix có single teachers, legal routed baseline, before/after student, retention và costs.']
 }
}


def new_lessons():
    sections = {}
    for filename in ['distributions_estimators.md','mixtures_contracts_capacity.md']:
        part = read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate distillation prose ID')
        sections.update(part)
    if set(sections)!=set(METADATA):
        raise ValueError('Distillation prose/metadata ID mismatch')
    output = []
    for lesson_id, m in METADATA.items():
        blocks = [{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t':'code','title':m['num']+' · Lab CPU trên phân phối nhỏ','lang':'Python · standard library',
             'prompt':'<p>Tự suy ví dụ và dự đoán từng output trước khi mở reference. Đổi một assumption rồi giải thích đại lượng nào còn hợp lệ.</p>',
             'solution':(LAB_DIR / m['lab']).read_text(encoding='utf-8'),
             'explain':'Phép tính và hợp đồng trên fixture; không là kết quả LLM training hoặc một implementation trainer hoàn chỉnh. Lab chưa được thực thi trong lần cập nhật này.'},
            {'t':'summary','items':m['summary']},
            {'t':'reflist','title':'Nguồn gốc, định nghĩa và giới hạn','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
            {'t':'quiz','qs':m['quiz']}])
        output.append({k:m[k] for k in ['num','short','title','lede']} |
                      {'id':lesson_id,'group':GROUP,'studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    videos = json.loads((REPO_ROOT/'curriculum_data/rlvr_v5/nathan_lambert_videos.json').read_text(encoding='utf-8'))
    mapping = json.loads((DATA_DIR/'video_mapping.json').read_text(encoding='utf-8'))
    expansions = {id:video_blocks(entries,videos['videos']) for id,entries in mapping.items()}
    path = '[KD1](lesson:kd-distributions) → [KD2](lesson:kd-estimators) → [KD3](lesson:kd-mixtures) → [KD4](lesson:kd-contracts) → [KD5](lesson:kd-capacity)'
    expansions['roadmap'] = [{'t':'p','x':inline('Nhánh distillation nền tảng: '+path+'. Đọc cùng OPD/MOPD và MR1–MR14 để nối loss, estimator, target, data contract và transfer evidence.')}]
    expansions['opd'] = [{'t':'h3','x':'Nền toán và hợp đồng triển khai OPD'},
        {'t':'p','x':inline('Học '+path+' để tự tính loss/gradient và chấm đúng student action. Đặc biệt, KD2 phân biệt Monte Carlo value, score surrogate và sparse MOPD loss; MR2 tiếp tục xử lý sequence occupancy.')},
        {'t':'reflist','title':'Nguồn primary cho các họ OPD','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in ['gkd','minillm','mopd']]}]
    expansions['mopd'] = [{'t':'p','x':inline('[KD3](lesson:kd-mixtures) suy arithmetic/geometric pooling và sequence mixtures, không mặc định mọi MOPD dùng một phép trộn. [KD4](lesson:kd-contracts) tách frozen Self/context/cache; [KD5](lesson:kd-capacity) giải thích capacity và giới hạn transfer.')},
        {'t':'reflist','title':'Hai nguồn có vai trò khác nhau',
         'items':[{'t':'Ma et al. · MOPD: paper phương pháp và thí nghiệm','u':SOURCES['mopd'][1]},
                  {'t':'Yumo Xu · tổng hợp các case study frontier (bài viết)','u':'https://yumoxu.notion.site/multi-teacher-on-policy-distillation'}]}]
    for id, text in {
        'mr1':'[KD1](lesson:kd-distributions) bổ sung dẫn xuất gradient temperature và ví dụ CE−entropy; [KD5](lesson:kd-capacity) giải một capacity-constrained projection thay vì suy luận từ tên divergence.',
        'mr2':'[KD2](lesson:kd-estimators) có fixed-prefix gradients, hai bẫy autodiff và CE/KL occupancy caveat; [KD4](lesson:kd-contracts) nối các đại lượng tới shifted tokens/masks.',
        'mr4':'[KD3](lesson:kd-mixtures) suy chi tiết hai weighted-KL identities và whole-sequence posterior weights. Loss averaging không mặc định là arithmetic distribution mixture.',
        'mr7':'[KD4](lesson:kd-contracts) trình bày scoring contract của trường hợp common-tokenizer thuận lợi; nó không thay thế alignment khi event spaces khác nhau.',
        'mr13':'[KD2](lesson:kd-estimators) tính ba loss khác nhau trên cùng singleton support, gồm generalized sparse KL dùng probabilities gốc trong paper MOPD Eq.5.',
        'resources':'Lộ trình distillation mới: '+path+'. Mỗi bài có ví dụ tự suy, lab fixture, quiz và nhiệm vụ chuyển giao; MR8–MR10 giữ phần đánh giá/retention/research nâng cao.',
    }.items():
        expansions[id] = [{'t':'p','x':inline(text)}]
    corrections = json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8'))
    return {'new_lessons':new_lessons(),'expansions':expansions,'corrections':corrections,
            'source_read_date':'2026-12-02','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Distillation lessons already registered')
    insertion = next(i for i,l in enumerate(output) if l['id']=='opd')
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {l['id']:l for l in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key]!=change['old']:
            raise ValueError('Stale distillation correction: '+change['lesson_id'])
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


def distillation_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst DISTILLATION_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=DISTILLATION_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate distillation lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='opd');
  if(insertion<0)throw new Error('Missing OPD insertion anchor');
  LESSONS.splice(insertion,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Distillation correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale distillation correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Distillation expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for distillation foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
