"""Paper lesson authoring transform; lab code is read as text, never executed."""
from copy import deepcopy
import json
from html import escape
from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/kl_free_opd_v5'
MARKER = '/* KL-free OPD paper lesson · v5 · 2026-12-04 */'
LESSON_ID = 'paper-kl-free-opd'


def new_lesson():
    lesson = {
        'id':LESSON_ID, 'num':'KD6', 'group':'Distillation · Paper Studies',
        'short':'BinaryOPD · C-MOPD',
        'title':'KL có cần thiết cho OPD? BinaryOPD, High-Disagreement Tokens & C-MOPD',
        'lede':'Đọc paper từ fixed-prefix gradient đến binary feedback, token ablations và consensus teachers; phân biệt thực nghiệm với bảo đảm toán học.',
        'studioPrompts':[
            'Không nhìn nguồn: giải thích vì sao sign reward có thể hữu ích dù không giữ độ lớn KL; nêu một giới hạn của repeated-feedback explanation.',
            'Tự suy fixed-prefix reverse-KL gradient và liên hệ BinaryOPD với TV; tính hai score vectors của fixture p=(.6,.3,.1),q=(.2,.3,.5).',
            'Thiết kế so sánh C-MOPD/routed MOPD với cùng teacher compute; khai báo routing, epsilon, tokenizer, masks, denominator, seeds và held-out domains.'
        ],
        'blocks':[
            {'t':'meaning','why':'Nối trực tiếp nền tảng KL/OPD với một cách thay reward và xử lý multi-teacher disagreement.',
             'learn':['Suy fixed-prefix KL score estimator và BinaryOPD reward.',
                      'Tính A/B/C token groups và consensus veto với strict thresholds.',
                      'Phân tích benchmark/Avg@8, rollout occupancy và denominator.',
                      'Thiết kế ablation có kiểm soát teacher compute và uncertainty.'],
             'pre':'OPD, MOPD, KD2/KD3, softmax gradient, IT4/IT8.',
             'next':'Đối chiếu KD2/KD3 và PG4; tự thiết kế protocol tái lập trước khi train.'},
            *read_sections('lesson.md',directory=DATA_DIR)[LESSON_ID],
            {'t':'code','title':'KD6 · Reward rules và exact expected score tại một prefix',
             'lang':'Python · standard library',
             'prompt':'<p>Tính tay binary/consensus rewards, rồi kiểm strict boundaries và valid-token denominator. Code minh họa không thực thi model hoặc full training recipe.</p>',
             'solution':(REPO_ROOT/'labs/kl_free_opd_v5/directional_rewards.py').read_text(),
             'explain':'Reference hữu hạn: reward construction và analytic score vectors; không là kết quả tái lập paper.'},
            {'t':'summary','items':[
                'BinaryOPD giữ dấu log-ratio, đổi expected gradient và không tự bảo đảm global convergence.',
                'High-disagreement ablations là kết quả theo model/threshold; sparse rewards chưa chứng minh compute speedup.',
                'C-MOPD theo strict consensus hoặc domain direction có veto; không bảo đảm không quên domain khác.',
                'Fixed-prefix graph, sampling law, denominator và evaluation protocol quyết định ý nghĩa kết quả.'
            ]},
            {'t':'reflist','title':'Nguồn paper và liên kết tra cứu','items':[
                {'t':'Do We Really Need KL Divergence for On-Policy Distillation of Large Language Models? · arXiv; số liệu bài học theo PDF người học cung cấp', 'u':'https://arxiv.org/abs/2609.33791'},
                {'t':'LeapLabTHU/KL-Free-OPD · repository được bản công khai trỏ tới; chưa audit source/runtime trong bài này','u':'https://github.com/LeapLabTHU/KL-Free-OPD'}
            ]},
            {'t':'quiz','qs':[
                quiz('p=(.6,.3,.1),q=(.2,.3,.5): binary rewards trên A/B/C?', ['[-1,0,+1]','[+1,0,-1]','[-ln3,0,ln5]','[0,0,0]'],0,'So q với p; equality cho 0. Log-ratio còn magnitude nên không phải binary reward.'),
                quiz('Tại prefix cố định, giữ reward r=[-1,0,1], expected logit score vector?', ['[-.6,0,.1]','[-.30,.15,.15]','[-1,0,1]','[0,0,0]'],1,'E_p r=-.5 và g_j=p_j(r_j-E_p r). Normalization tạo gradient ở cả token B.'),
                quiz('Domain đầu,ell=(.9,-.8,.1),epsilon=.8:C-MOPD reward?', ['+1','-1','0','Trung bình ell'],2,'Điều kiện strict ell_non-domain>-.8 không thỏa tại đúng biên.'),
                quiz('Bản PDF nói A dưới1.5% tokens đủ học trong một setup. Suy ra gì?', ['Mọi model chỉ cần1.5% teacher compute','Low-disagreement tokens luôn vô dụng','KL sai về mặt toán','Có bằng chứng về token selection trong setup đó; cần đo lại khi đổi model/budget'],3,'Kept reward ratio không bằng tiết kiệm compute; tỷ lệ không là universal constant.'),
                quiz('Avg@8 trong Tables2–3 có mặc nhiên là pass@8 hoặc8 training seeds?', ['Không;đó là trung bình qua8 samples theo protocol','Có,cả hai','Luôn là8 seeds','Luôn là xác suất ít nhất một đáp án đúng'],0,'Không suy significance hoặc pass@k từ tên average.'),
                quiz('Response mask có4 valid tokens,rewards[1,0,0,0]. Denominator minh họa paper?', ['1','4','3','0'],1,'Zero-reward valid tokens vẫn tính trong denominator; microbatch weighting còn phải giữ riêng.')
            ]}
        ]
    }
    # Learner-facing pseudocode is explanatory HTML, never an executable lab.
    algorithm = """for each training step:
    prompts, domain = sample_training_batch()
    rollout, masks = generate(student_checkpoint, prompts, decoding_protocol)
    current_logp = score_student_on_same_tokens(rollout)  # differentiable
    teacher_logp = score_frozen_teachers(rollout)         # no gradients
    ell = teacher_logp - stop_gradient(current_logp)
    reward = binary_or_consensus_rule(ell, domain, epsilon)
    advantage = stop_gradient(response_mask * reward)
    loss = declared_surrogate(current_logp, advantage, reference_logp)
    loss = declared_microbatch_reduction(loss, response_mask)
    update_student_only(loss)
    log_task_scores_reward_fractions_and_compute()
"""
    at=next(i for i,b in enumerate(lesson['blocks'])
            if b.get('x')=='High-disagreement tokens: can thiệp nào đã được làm?')
    lesson['blocks'].insert(at, {'t':'p','x':'<b>Pseudocode theo dependency của dữ liệu</b><br><code style="display:block;white-space:pre-wrap">'+escape(algorithm)+'</code>'})
    qs=next(b['qs'] for b in lesson['blocks'] if b['t']=='quiz')
    qs.extend([
        quiz('Token C có log(p/q) âm trong một draw. Điều này có mâu thuẫn KL nonnegative?',
             ['Có,KL không thể chứa hạng âm','Không;nonnegativity nói về expectation đầy đủ theo p','Có nếu teacher tốt','Có nếu p dương'],1,'Trong fixture C cho −ln5 nhưng weighted sum trên A/B/C vẫn dương.'),
        quiz('Với binary logit direction g=(-.30,.15,.15),p=(.6,.3,.1),softmax probability tangent là gì?',
             ['(-.108,.081,.027)','(-.30,.15,.15)','(-1,0,1)','(0,0,0)'],0,'E_p g=-.12;J_softmax g có tọa độ p_j(g_j-E_p g). Đây là derivative,không finite-step result.'),
        quiz('Tại fixed prefix,teacher cố định,positive common support và không có ties,expected BinaryOPD score liên hệ TV ra sao?',
             ['Bằng gradient KL','Bằng −gradient entropy','Bằng −2 gradient TV','Không thể có biểu thức kỳ vọng'],2,'TV=half sum|p−q| và sign(log q/p)=−sign(p−q). Chưa suy convergence của network.'),
        quiz('Khi đổi epsilon từ0 tới rất lớn,C-MOPD trên fixed finite log-ratios và domain sign khác0 tiến tới rule nào?',
             ['Teacher arithmetic mixture','Routed reverse-KL reward','Verifier reward','Routed binary reward theo domain teacher'],3,'Threshold nới cho domain direction được nhận;reward vẫn chỉ +1/−1,không trở thành log-ratio magnitude.'),
        quiz('Một microbatch có2 valid tokens,một có8,mỗi microbatch1 sequence. Sequence-weighted token means cho per-token weights?',
             ['Cả hai đều1/10','1/4 ở microbatch ngắn;1/16 ở microbatch dài','1/2 ở mọi token','1/2 và1/8'],1,'Mỗi microbatch weight1/2;chia tiếp cho2 hoặc8 valid tokens.'),
        quiz('Student prob .1;math/code/IF probs .25/.03/.12;domain math,epsilon .8:C-MOPD và AvgBinary?',
             ['Cả hai+1','C-MOPD−1;AvgBinary0','C-MOPD0;AvgBinary+1/3','Cả hai0'],2,'Code ell=ln.3≈−1.204 veto domain+,còn signs (+,−,+) vẫn average+1/3.'),
        quiz('Vì sao reward+1 không bảo đảm sampled probability tăng sau full neural optimizer step?',
             ['Vì softmax không khả vi','Vì teacher luôn sai','Vì log-ratios luôn âm','Shared parameters,batch contributions và optimizer có thể đổi actual displacement'],3,'Một token reward chỉ cho một contribution;probability change phải theo toàn bộ update và model Jacobian.'),
        quiz('Sparse A-only tốt hơn random95% có tự cô lập được lợi ích của token placement?',
             ['Chưa;cần thêm matched count/scale/compute controls','Có vì đều là sparse','Có vì mọi token độc lập','Có vì kept ratio không ảnh hưởng scale'],0,'Các comparisons đổi cả số nonzero rewards và effective gradient scale;matched controls giúp phân biệt explanations.')
    ])
    n=0
    for block in lesson['blocks']:
        if block['t']=='h3':
            n+=1
            block['idx']=f'KD6.{n}'
    return lesson


def curriculum_data():
    return {'lesson':new_lesson(),'after':'mopd','expansions':{
        key:[{'t':'p','x':inline('Đọc tiếp [KD6 · BinaryOPD và C-MOPD](lesson:paper-kl-free-opd): paper study về dấu log-ratio, high-disagreement token ablations, consensus veto và giới hạn thực nghiệm.')}]
        for key in ['opd','mopd','kd-estimators','kd-mixtures','kl','resources']
    }}


def apply_to_catalogue(catalogue):
    out=deepcopy(catalogue)
    if any(l['id']==LESSON_ID for l in out):
        raise ValueError('Paper lesson already registered')
    data=curriculum_data()
    index=next(i for i,l in enumerate(out) if l['id']==data['after'])
    out.insert(index+1,data['lesson'])
    for lesson in out:
        if lesson['id'] in data['expansions']:
            i=next((i for i,b in enumerate(lesson['blocks']) if b['t']=='quiz'),len(lesson['blocks']))
            lesson['blocks'][i:i]=data['expansions'][lesson['id']]
    return out


def kl_free_opd_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst KL_FREE_OPD_PAPER = '+payload+';\n'+r"""{
const data=KL_FREE_OPD_PAPER;
if(LESSONS.some(l=>l.id===data.lesson.id))throw new Error('Duplicate KL-free OPD lesson');
const index=LESSONS.findIndex(l=>l.id===data.after);
if(index<0)throw new Error('Missing MOPD anchor');
LESSONS.splice(index+1,0,data.lesson);
for(const [id,blocks] of Object.entries(data.expansions)){
 const lesson=LESSONS.find(l=>l.id===id);
 if(!lesson)throw new Error('Missing KL-free OPD crosslink target: '+id);
 let i=lesson.blocks.findIndex(b=>b.t==='quiz');
 if(i<0)i=lesson.blocks.length;
 lesson.blocks.splice(i,0,...blocks);
}
}
"""
    if text.count(ANCHOR)!=1:
        raise ValueError('Missing final progress-registration anchor')
    return text.replace(ANCHOR,script+'\n'+ANCHOR,1)
