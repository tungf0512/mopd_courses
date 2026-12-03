"""Sampling/decoding curriculum authoring; lab source is embedded without execution."""
from copy import deepcopy
import json
from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/sampling_decoding_v5'
LAB_DIR = REPO_ROOT / 'labs/sampling_decoding_v5'
MARKER = '/* Sampling Decoding foundations · v5 · 2026-12-03 */'
SOURCES = {
 'typical':('Meister et al. · probabilistic strings and locally typical decoding §2/4','https://arxiv.org/html/2202.00666v2'),
 'gumbel':('Huijben et al. · categorical/CDF and Gumbel-max §II/IV/V','https://arxiv.org/html/2110.01515v2'),
 'multinomial':('PyTorch2.15 multinomial · weights,indices,replacement and generator contract','https://docs.pytorch.org/docs/2.15/generated/torch.multinomial.html'),
 'nucleus':('Holtzman et al. · nucleus truncation and task-specific empirical scope','https://arxiv.org/pdf/1904.09751'),
 'generation':('Transformers generation · decoding,stopping,score and configuration contracts','https://huggingface.co/docs/transformers/main_classes/text_generation'),
 'processors':('Transformers generation utilities · selected processor semantics','https://huggingface.co/docs/transformers/internal/generation_utils'),
 'processor-source':('Transformers logits_process.py · pinned source inspected as text only','https://github.com/huggingface/transformers/blob/98143127ad83facfb0711268fcdcf2bc17cb0cf5/src/transformers/generation/logits_process.py'),
 'gnmt':('Wu et al. · GNMT beam objective and length normalization','https://arxiv.org/pdf/1609.08144'),
 'length':('Murray & Chiang · length bias and decoding objectives','https://aclanthology.org/W18-6322/'),
 'mbr':('Eikema & Aziz · §7.4,MAP versus expected-utility decoding','https://arxiv.org/html/2005.10283v2'),
 'mbr-sampling':('Eikema & Aziz · sampling approximations,candidates and utility-estimation budgets','https://aclanthology.org/2022.emnlp-main.754/'),
 'self-consistency':('Wang et al. · sample paths and aggregate answers','https://arxiv.org/html/2203.11171v4'),
 'speculative':('Leviathan et al. · Algorithm1,acceptance proof and cost assumptions','https://proceedings.mlr.press/v202/leviathan23a/leviathan23a.pdf'),
 'speculative-chen':('Chen et al. · exact speculative sampling and target/proposal probabilities','https://arxiv.org/pdf/2302.01318'),
 'codex':('Chen et al. · pass@k evaluation and estimator','https://arxiv.org/pdf/2107.03374'),
 'reproducibility':('PyTorch2.15 reproducibility · seeds and execution-environment limits','https://docs.pytorch.org/docs/2.15/notes/randomness.html'),
 'batch-invariance':('Thinking Machines · batch invariance and inference nondeterminism,2025 source','https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/'),
}


def spec(num, short, title, lede, learn, pre, next_step, lab, refs, summary, questions, studio):
    return dict(num=num,short=short,title=title,lede=lede,learn=learn,pre=pre,
                next=next_step,lab=lab,refs=refs,summary=summary,
                quiz=[quiz(*q) for q in questions],studio=studio)


METADATA = {
 'sd-sequences':spec('SD1','Sequence Law · EOS · Censoring',
 'Sampling trên Cả Chuỗi: Chain Rule, EOS, Stopping & Output Events',
 'Theo distribution của sampled IDs trước khi gộp nó với completed text hoặc truncated response.',
 ['Tách base policy,behavior policy và decision scores.','Tính complete/prefix event qua chain rule có EOS.',
  'Phân biệt natural stop,length cap và selected population.','Nêu termination và rendering assumptions.'],
 'F8/PB1,SF1;TK3 text/token event.','SD2 categorical draw;SD8 logging/evaluation.',
 'sequence_events.py',['typical','generation'],
 ['Response likelihood có EOS khác probability một prefix chưa dừng.',
  'Local normalized transitions chưa bảo đảm termination almost surely.','Cap/rendering/selection định nghĩa output protocol và event được chấm.'],
 [
 ('q(A)=.6,q(EOS)=.4 mỗi bước:completed A,EOS có mass?', ['.24','.6','.4','.36'],0,'Chain rule nhân.6*.4;prefix A có mass.6.'),
 ('Cap2 trong toy:trajectory A,A,cap có mass?', ['.24','.36','.144','0'],1,'Hai lần sample A:.6²,chưa sample EOS.'),
 ('Chỉ giữ samples EOS trước cap2:empty-response share?', ['.4','.5','.625','1'],2,'Mass completed .4+.24=.64;conditional share .4/.64=.625.'),
 ('Normalized next-token policy có tự bảo đảm EOS hữu hạn?', ['Có','Có nếu vocabulary hữu hạn','Có nếu dùng softmax một lần','Không;cần termination assumptions hoặc external cap'],3,'Có thể mask EOS mãi hoặc có positive mass trên infinite continuation.')],
 ['Giải thích prefix A và completed A,EOS bằng hai events có xác suất khác nhau.',
  'Tính tree cap2,mass.64 và selection share.625;kể các stopping reasons.',
  'Nộp prompt/sample IDs,base/behavior rule,EOS/cap conventions,rendering map và scored event.']),
 'sd-categorical':spec('SD2','CDF · Gumbel · RNG Contracts',
 'Một Bước Lấy Mẫu: Categorical, Inverse CDF, Gumbel-max & Random State',
 'Hiểu sample index được tạo từ weights và random inputs như thế nào trước khi dùng thư viện.',
 ['Suy CDF interval probabilities và boundary rules.','Tách categorical draws,multinomial counts và replacement.',
  'Suy exponential race/Gumbel temperature scaling.','Phân biệt discrete sampler,relaxation và reproducibility.'],
 'SD1/PB1/PB3,F2 softmax;CA3 estimators.','SD3 logits transforms;SD6 independent candidates;SD8 protocol.',
 'categorical_draws.py',['gumbel','multinomial','reproducibility'],
 ['CDF interval length bằng outcome probability;zero weights không được chọn.',
  'Without replacement đổi law;Gumbel-max chưa là differentiable relaxation.',
  'Same distribution chưa là same seed→same trajectory qua mọi algorithms/backends.'],
 [
 ('p=(.2,.3,.5),u=.25 với half-open CDF intervals:chọn index0-based nào?', ['0','1','2','Không chọn được'],1,'CDF thresholds.2,.5,1;u thuộc interval thứ hai.'),
 ('Hai independent draws,p(A)=.5:P(AA)?', ['0','.5','.25','1'],2,'Replacement/independence cho.5²;without replacement là law khác.'),
 ('Sample softmax(z/tau) bằng Gumbel chuẩn G:biểu thức nào đúng?', ['argmax((z+G)/tau)','argmax(z+G) mọi tau','argmax(z/tau) không noise','argmax(z/tau+G)'],3,'Tương đương argmax(z+tau*G),không scale chung cả sum.'),
 ('Gumbel-max hard argmax có tự cho pathwise gradient thông thường qua discrete index?', ['Không;relaxation/straight-through là lựa chọn riêng','Có luôn unbiased','Có nếu có seed','Có nếu vocabulary lớn'],0,'Discrete index khác soft relaxation và score-function estimator.')],
 ['Giải thích categorical index khác counts và two draws without replacement.',
  'Vẽ CDF,tính supplied-uniform choices và suy exponential-race rates.',
  'Nộp weights/domain/endpoints/replacement/noise scaling/ties/RNG và gradient-estimator scope.']),
 'sd-transforms':spec('SD3','Temperature · Truncation · Order',
 'Tạo Phân Phối Giải Mã: Temperature, Top-k, Top-p, Min-p & Typical',
 'Xác định distribution sau mọi transformations và chứng minh khi nào thứ tự làm nó thay đổi.',
 ['Suy temperature entropy/limit với fixed support.','Tính normalized top-k/top-p/min-p và ties.',
  'Dựng noncommuting pipeline counterexample.','Phân biệt locally typical score với likelihood và correctness.'],
 'F8/SD2,F2 entropy,PB1 conditioning.','SD5 constraints/penalties;SD8 behavior log-probs.',
 'logit_transforms.py',['nucleus','typical','processor-source'],
 ['Temperature0 là special decoding rule,không phép chia logits cho0.',
  'Nucleus giữ crossing token;top-k ties/minimum-keep tùy contract.',
  'Order có thể đổi support và probabilities;entropy chưa là task quality.'],
 [
 ('p=(.6,.3,.1),top-p.65 giữ tập nào theo minimal cumulative prefix?', ['Chỉ token0','Cả ba','Tokens0 và1','Tokens1 và2'],2,'Mass.6 chưa đủ,thêm.3 thành.9 rồi normalize.'),
 ('Top-k2 rồi top-p.65 trên p ấy cho gì?', ['(.6,.3,.1)','(2/3,1/3,0)','Uniform','(1,0,0)'],3,'Sau top-k,mass token0 là2/3>.65,nucleus thành singleton.'),
 ('Min-p a=.3,pmax=.6 dùng threshold nào?', ['.18','.3','.6','.9'],0,'Relative threshold a*pmax,khác cumulative mass.'),
 ('Tau→0 dương với nhiều tied maxima cho giới hạn nào?', ['Luôn index0','Uniform trên tied maxima trong số thực;greedy tie rule là lựa chọn riêng','Uniform toàn vocabulary','Không có distribution'],1,'Unique-max limit khác tie case;masked coordinates không được khôi phục.')],
 ['Giải thích transformations khác sampler và tại sao cùng hyperparameters chưa là cùng policy.',
  'Tính top-k/top-p/min-p,order counterexample và temperature-before-nucleus fixture.',
  'Nộp history/allowed set/score transforms/order/ties/thresholds/normalization/fallback và quality protocol.']),
 'sd-search':spec('SD4','Greedy · Beam · Objective',
 'Tìm Kiếm Chuỗi: Greedy, Beam Search, Length Scores & Stopping Bounds',
 'Phân biệt local choice,finite search approximation và objective của completed outputs.',
 ['Dựng greedy không tìm được sequence MAP.','Theo active/finished beam và pruning.',
  'Suy raw-prefix upper bound và điều kiện dừng.','Tách length-normalized objective,quality và beam state.'],
 'SD1/SD3,KV2 beam ownership.','SD5 constrained search;SD6 decision rules.',
 'sequence_search.py',['gnmt','length','mbr','generation'],
 ['Greedy conditional maxima không bảo đảm global sequence MAP.',
  'Finite beam prune histories và cần EOS/stopping/score conventions.',
  'Length normalization đổi objective;raw stopping bound không áp mọi bonus/normalization.'],
 [
 ('Cây A.6/B.4;Aa.51/Ab.49;Bc.99/Bd.01:MAP path mass?', ['Aa .306','Ab .294','Bd .004','Bc .396'],3,'Greedy chọn Aa,nhưng .4*.99=.396 lớn nhất.'),
 ('Raw prefix logprob là upper bound completions khi nào?', ['Extensions chỉ cộng log probabilities≤0,không positive bonus','Mọi normalized score','Mọi reward model','Chỉ cần beam width lớn'],0,'Length/reward adjustments cần bound riêng.'),
 ('Short logP−2,length1;long−3,length3:mean-logP chọn gì?', ['Short','Long vì−1>−2','Luôn tie','Không tính được'],1,'Raw likelihood lại chọn short;hai objectives khác nhau.'),
 ('Beam widthB có tương đương B independent samples từ base policy?', ['Có','Có nếu có EOS','Không;search/pruning tạo candidate process khác','Có nếu normalized'],2,'Candidate scores/ranks không tự là sampling probabilities.')],
 ['Giải thích search error và objective mismatch bằng cây bốn completed paths.',
  'Tính MAP.396,greedy.306,length-score reversal và raw-prefix stopping bound.',
  'Nộp search space,score/EOS/active-finished/pruning/ties/stopping bound và parent-state mappings.']),
 'sd-constraints':spec('SD5','Penalties · Grammar · Conditional Law',
 'Giải Mã Có Ràng Buộc: Repetition, N-grams, Grammar & Dead Ends',
 'Theo score,allowed set và state để hiểu validity guarantees và distribution thực sự được tạo.',
 ['Tách additive/sign-aware penalties và prompt counts.','Suy token n-gram/parser state và dead-end policies.',
  'Phân biệt syntax/schema/task correctness.','Chứng minh local feasible mask khác global conditional sampling.'],
 'SD3,PB1 conditional probability,TK2 boundaries;KV3 state.','SD7 rollback;SD8 behavior support.',
 'constraints_and_penalties.py',['processor-source','processors','generation'],
 ['Soft penalties khác hard exclusion;token counts/history policy phải rõ.',
  'Token bytes/parser state và budget quyết định constraint validity.',
  'Local masking bỏ future valid-completion mass nên chưa là global conditional law.'],
 [
 ('Seen logits2,−2 với sign-aware r2 cho gì?', ['1,−4','1,−1','4,−1','0,0'],0,'Positive chia2,negative nhân2 để hạ score ở cả hai dấu.'),
 ('History A,B,A với no-repeat bigram:token nào bị cấm theo history ấy?', ['A','B','Cả vocabulary','Chỉ EOS'],1,'A,B đã xuất hiện;nối B sau A lặp bigram ấy.'),
 ('P(A)=P(B)=.5,valid suffix masses.9/.1:P(A|valid completion)?', ['.5','.45','.9','.1'],2,'Joint valid masses.45/.05;normalize thành.9/.1.'),
 ('Grammar mask bảo đảm điều gì khi sequence hoàn tất theo đúng grammar contract?', ['Mọi fact đúng','Reward chắc chắn cao','Không bao giờ hết budget','Syntactic validity theo grammar;semantic correctness cần đánh giá riêng'],3,'Dead ends,budget và schema/semantic coverage vẫn cần policies rõ.')],
 ['Giải thích penalty/mask/grammar và syntax khác truth bằng một constrained response.',
  'Tính sign-aware logits,banned bigram và local.5/global.9 counterexample.',
  'Nộp token/byte representation,counts/parser state,allowed-set normalization,dead-end/budget/rollback policies.']),
 'sd-decisions':spec('SD6','Voting · Best-of-N · MBR',
 'Chọn Giữa Nhiều Câu Trả Lời: Answer Mass, Self-consistency, Best-of-N & MBR',
 'Nêu rõ đang tìm modal path,modal answer,verifier winner hay expected utility.',
 ['Gộp probability qua paths cùng answer.','Nêu assumptions và failure modes của voting.',
  'Tách oracle pass@N khỏi practical selector.','Tính expected utility và sampling approximation weights.'],
 'SD1/SD4,N6,RM4;PB2 expectations.','SD8 evaluation/log-prob contracts;VR6 capstone.',
 'candidate_decisions.py',['self-consistency','mbr','mbr-sampling','codex'],
 ['Most likely path chưa là most likely answer.',
  'Votes ổn định quanh modal answer,modal answer có thể sai.',
  'Best-of-N/MBR phụ thuộc selector/utility và budget;oracle coverage khác selected accuracy.'],
 [
 ('Paths masses.4/.35/.25,answers A/B/B:modal answer mass?', ['A .4','B .6','B .35','Tie'],1,'Gộp hai B paths thành.6 thay vì chọn từng path riêng.'),
 ('Independent success.2,N5:oracle pass5?', ['.2','1','.67232','.4'],2,'1−.8^5=.67232;imperfect selector không tự đạt mức này.'),
 ('p(A/B/C)=.4/.35/.25,diag utility1,B-C.9,các offdiag khác0:MBR utility winner?', ['A .4','C .25','C .565','B .575'],3,'U(B)=.35+.9*.25=.575,MAP lại chọnA.'),
 ('References iid từ q:estimate E_q[u(a,r)] thế nào?', ['Mean utility trên samples;không tự nhân q lần nữa','Luôn deduplicate bỏ counts','Dùng beam rank làm weight','Nhân thêm q mọi sample'],0,'Sampling frequencies đã mang q;thay weights đổi estimator.')],
 ['Giải thích modal path/modal answer/reward winner/expected utility bằng cùng candidate set.',
  'Tính answerB.6,oracle.67232 và utilityB.575;dựng voting ổn định quanh wrong mode.',
  'Nộp candidate/reference policies,extractor,utility/verifier,ties/abstention,budgets và reported metric.']),
 'sd-speculation':spec('SD7','Exact Correction · Prefix · Cost',
 'Speculative Sampling từ Probability Mass: Acceptance, Residual, Chunk & Cost',
 'Tự chứng minh distribution target và theo accepted-prefix state trước khi nói về speed.',
 ['Chứng minh accepted+residual mass bằng Q.','Tính overlap/TV và proposal-zero-support cases.',
  'Theo accepted chunk,correction/bonus và rollback.','Suy expected tokens/cost với assumptions và stopping limits.'],
 'SD2/SD3/SD5,S2,KV1/KV3;PB1.','SD8 protocol;sampling/rollout implementation audit.',
 'speculative_mass.py',['speculative','speculative-chen','generation'],
 ['P là actual proposal,Q là desired target tại cùng prefix;map notation với paper.',
  'Residual correction giữ Q trong exact algorithm;same distribution chưa là same seeded sample.',
  'Tokens/round không bằng speedup;cost,EOS/cap và state restoration cần scope.'],
 [
 ('P(.6,.3,.1),Q(.2,.3,.5):overall acceptance alpha?', ['.4','.8','.6','1'],2,'Sum min(P,Q)=.2+.3+.1=.6.'),
 ('Reject trong toy ấy:residual normalized là gì?', ['Q gốc','P gốc','Uniform','(0,0,1)'],3,'Positive difference chỉ còn token3,mass.4.'),
 ('Alpha.5,gamma2,không EOS/cap:expected tokens/round?', ['1.75','2','1.5','3'],0,'1+alpha+alpha²=1.75 dưới constant conditional acceptance toy.'),
 ('Round cost2 baseline-token units và expected tokens1.75:speed ratio toy?', ['2','0.875','1.75','Luôn>1'],1,'1.75/2=.875;nhiều tokens/round vẫn có thể chậm hơn.')],
 ['Giải thích exact distribution khác same-seed trajectory và quality/speed claims.',
  'Suy min+positive-residual proof,toyalpha.6 và cost counterexample.875.',
  'Nộp actual P/intended Q,prefix/transforms/vocabulary,residual,state commit/rollback,EOS/cap và timing scope.']),
 'sd-protocol':spec('SD8','Log-probs · Support · Evaluation',
 'Hợp Đồng Sampling/Decoding: Behavior Log-probs, Reproducibility & Evaluation',
 'Gắn mỗi score và metric với policy,trajectory,event và budget cụ thể.',
 ['Tính base versus normalized behavior log-probs.','Suy importance-support failure và trajectory ratios.',
  'Tách distributional equality,repeatability và batch invariance.','Đọc pass@k/selection metrics theo decoder/stopping/budget.'],
 'SD1–SD7,PG4/KD2;F8/TK3.','VR6/HF7 evaluation và project protocol.',
 'decoding_protocol.py',['generation','multinomial','codex','reproducibility','batch-invariance'],
 ['Logq=logpi−log retained mass khi conditioning trên retained support.',
  'Missing target support không sửa được chỉ bằng reweight retained samples.',
  'Decoder/stopping/RNG/score semantics và budget thuộc evaluation artifact.'],
 [
 ('Base p(A)=.6,top2 mass.9:behavior probability A?', ['.6','.9','1','2/3'],3,'Renormalize .6/.9=2/3;logprob cũng phải đổi.'),
 ('Behavior q(C)=0,target pi(C)=.1:event1[C] có khôi phục bằng reweight samples q không?', ['Không;target mass ngoài behavior support','Có nếu nhiều seed','Có nếu lưu logits','Luôn bằng0 dưới target'],0,'Mọi sampled event value0;missing support là structural condition.'),
 ('Pass@1 có bắt buộc dùng greedy?', ['Có','Không;cần khai báo decoder được dùng','Chỉ với beam','Chỉ với temperature0'],1,'Metric và decoding protocol phải được báo cùng nhau.'),
 ('n5 candidates,c1 correct,k2:subset pass estimator?', ['.2','.8','.4','1'],2,'1−C(4,2)/C(5,2)=1−6/10=.4.')],
 ['Giải thích một token có base logprob và behavior logprob khác nhau nhưng đều có mục đích rõ.',
  'Tính log normalization correction,support counterexample và subset coverage.4.',
  'Nộp model/tokenizer/template IDs,trajectory IDs,decoder order,RNG/stopping,budgets và score/metric definitions.']),
}


def new_lessons():
    sections={}
    for filename in ['probability.md','algorithms.md','decision_systems.md']:
        part=read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate sampling/decoding prose ID')
        sections.update(part)
    if set(sections)!=set(METADATA):
        raise ValueError('Sampling/decoding prose/metadata mismatch')
    output=[]
    for id,m in METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[id])]
        blocks.extend([
          {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
           'prompt':'<p>Tính tay trước khi mở reference. Đổi một assumption rồi giải thích kết luận nào còn giữ.</p>',
           'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
           'explain':'Finite probability/tree/state records;không là model/API execution,numerical experiment hoặc benchmark đã xác minh.'},
          {'t':'summary','items':m['summary']},
          {'t':'reflist','title':'Primary sources và API/source scope','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
          {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']}|{'id':id,'group':'Sampling và Decoding · Probability,Search và Decision','studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    messages={
      'roadmap':'Sau F8: [SD1](lesson:sd-sequences) → [SD2](lesson:sd-categorical) → [SD3](lesson:sd-transforms) → [SD4](lesson:sd-search) → [SD5](lesson:sd-constraints) → [SD6](lesson:sd-decisions) → [SD7](lesson:sd-speculation) → [SD8](lesson:sd-protocol).',
      'resources':'Nhánh [SD1–SD8](lesson:sd-sequences) nối sequence probability/EOS,categorical sampling,transforms/search/constraints với multi-candidate decisions,speculative correction và evaluation contracts.',
      'g1-sampling':'[SD1](lesson:sd-sequences)/[SD2](lesson:sd-categorical) xây sequence law và categorical draw; [SD3](lesson:sd-transforms) suy transforms/order; [SD4](lesson:sd-search)/[SD5](lesson:sd-constraints) theo search/validity. [SD6](lesson:sd-decisions) → [SD7](lesson:sd-speculation) → [SD8](lesson:sd-protocol) nối decision,speed và score/evaluation protocol.',
      'n-reason':'[SD6](lesson:sd-decisions) tách modal path/modal answer,best-of-N và expected utility; [SD8](lesson:sd-protocol) gắn accuracy/pass@k với decoder,extractor,stopping và budget.',
      'sys-inference':'[SD7](lesson:sd-speculation) chứng minh accepted+residual mass và tách tokens/round khỏi speed; [SD8](lesson:sd-protocol) ghi behavior scores/EOS/budgets cạnh cache và scheduling.',
      'kv-validity':'[SD5](lesson:sd-constraints) bổ sung counts/parser rollback; [SD7](lesson:sd-speculation) suy probability correction; [SD8](lesson:sd-protocol) tách distributional equality với seeded trajectory equality.',
      'kv-layout':'[SD4](lesson:sd-search) theo active/finished beams và objective-specific stopping; [SD6](lesson:sd-decisions) giải vì sao beam candidates chưa là independent samples.',
      'tk-unigram':'[SD1](lesson:sd-sequences) tách prefix/completed/capped events; [SD8](lesson:sd-protocol) giữ sampled IDs và score semantics trước rendering/postprocessing.',
      'sft-objective':'[SD1](lesson:sd-sequences) phân biệt conditional sequence law với stopping protocol; [SD8](lesson:sd-protocol) tách base likelihood khỏi behavior/search/reward scores.',
      'pg-kl-gradients':'[SD3](lesson:sd-transforms) có truncation order counterexample; [SD8](lesson:sd-protocol) suy normalization correction và support failure theo behavior policy.',
      'kd-estimators':'[SD8](lesson:sd-protocol) nối exact behavior denominator với sampled trajectory/protocol; [SD2](lesson:sd-categorical) tách hard categorical sampler khỏi differentiable relaxation.',
      'rm-overoptimization':'[SD6](lesson:sd-decisions) phân biệt oracle coverage,selected accuracy và expected utility với budgets/extractor/utility rõ.',
      'vr-evaluation':'[SD6](lesson:sd-decisions)/[SD8](lesson:sd-protocol) phân biệt voting,best-of-N,oracle pass@k;decoder/stop reasons và token/selection budgets phải đi cùng metric.',
    }
    return {'new_lessons':new_lessons(),'insertions':[{'after':'g1-sampling','ids':list(METADATA)}],
            'expansions':{id:[{'t':'p','x':inline(message)}] for id,message in messages.items()},
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}

def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Sampling/decoding lessons already registered')
    planned = {l['id']:l for l in data['new_lessons']}
    for group in data['insertions']:
        insertion = next(i for i,l in enumerate(output) if l['id']==group['after']) + 1
        output[insertion:insertion] = deepcopy([planned[id] for id in group['ids']])
    lookup = {l['id']:l for l in output}
    for change in data['corrections']:
        target = lookup[change['lesson_id']]
        for key in change['path'][:-1]:
            target = target[key]
        key = change['path'][-1]
        if target[key]!=change['old']:
            raise ValueError('Stale Sampling/decoding correction: '+change['lesson_id'])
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


def sampling_decoding_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst SAMPLING_DECODING_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=SAMPLING_DECODING_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Sampling/decoding lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Sampling/decoding insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Sampling/decoding correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Sampling/decoding correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Sampling/decoding expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Sampling/decoding foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
