"""RLVR lessons and official Nathan Lambert video mappings; never executes labs."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/rlvr_v5'
LAB_DIR = REPO_ROOT / 'labs/rlvr_v5'
MARKER = '/* RLVR curriculum and RLHF videos · v5 · 2026-12-02 */'
GROUP = 'RLVR · Từ nền tảng đến thực hành'
OBJECTIVE_CORRECTIONS = [
    {'id':'u-value','index':0,
     'before':'Viết được công thức policy gradient chung cho LLM và chỉ ra chỗ DUY NHẤT các thuật toán khác nhau: cách dựng advantage.',
     'after':'Viết công thức score-gradient chung cho setting reward cố định; so sánh cách dựng advantage trong một ablation giữ cố định loss, masks, KL và sampling.'},
    {'id':'u-value','index':1,
     'before':'Giải thích vì sao GRPO và RLOO chỉ khác nhau một hệ số, và vì sao baseline "trung bình nhóm" thiên lệch nhẹ.',
     'after':'Suy hệ số G/(G−1) giữa RLOO và group centering không chuẩn hóa; nêu vì sao std normalization, clipping và weighting làm mất tương đương giữa toàn pipeline.'},
]

SOURCES = {
    'tulu': ('Tülu 3 · §6 RLVR và §7 evaluation', 'https://arxiv.org/html/2411.15124v5'),
    'r1': ('DeepSeek-R1 · recipe lịch sử, bản v1 §2', 'https://arxiv.org/html/2501.12948v1'),
    'dapo': ('DAPO · bản v2 §3, bốn can thiệp', 'https://arxiv.org/html/2503.14476v2'),
    'rloo': ('REINFORCE-style RLHF · RLOO §2.3', 'https://arxiv.org/html/2402.14740v2'),
    'remax': ('ReMax · bản v4 §4.2', 'https://arxiv.org/html/2310.10505v4'),
    'humaneval': ('HumanEval · protocol và thực thi code', 'https://github.com/openai/human-eval'),
    'passk': ('Evaluating LLMs Trained on Code · pass@k, Appendix A', 'https://arxiv.org/html/2107.03374v2'),
    'fractions': ('Python · Fraction từ chuỗi và float', 'https://docs.python.org/3/library/fractions.html'),
    'ifeval': ('IFEval · các chỉ dẫn kiểm tra được', 'https://arxiv.org/abs/2311.07911v1'),
    'lean': ('Lean · Axioms and Computation', 'https://lean-lang.org/theorem_proving_in_lean4/Axioms-and-Computation/'),
}

METADATA = {
 'vr-foundations': {
  'num':'VR1', 'short':'RLVR: Mục tiêu & feedback',
  'title':'RLVR từ đầu: Nhiệm vụ, Verifier, Reward & Policy Objective',
  'lede':'Phân biệt nguồn feedback với thuật toán tối ưu và viết được một objective RLVR có giả định rõ.',
  'learn':['Phân biệt RLHF, RLAIF, RLVR và PPO/GRPO theo đúng trục khái niệm.',
           'Suy objective và score gradient reward cuối chuỗi trong setting đơn giản.',
           'Tách checker acceptance, task correctness, SFT và inference search.'],
  'pre':'R1–R3; F1/F3 giúp đọc kỳ vọng và gradient; B6 về reward.',
  'next':'VR2: hợp đồng verifier; VR3: vòng dữ liệu; C1: giới hạn pass@k.',
  'lab':'policy_objective.py', 'refs':['tulu','r1','ifeval'],
  'summary':['RLVR mô tả cách tạo reward; nó có thể dùng nhiều thuật toán cập nhật.',
             'Terminal reward không cung cấp trực tiếp causal credit cho từng token.',
             'Tối ưu checker acceptance cần đánh giá độc lập về task success.'],
  'quiz':[
    quiz('Một pipeline dùng unit-test reward và PPO với critic có phải RLVR không?',
         ['Có, nguồn reward và optimizer là hai trục khác nhau','Không, RLVR bắt buộc GRPO','Chỉ khi bỏ reference policy','Chỉ khi không có SFT'],0,'RLVR không bị định nghĩa bởi một optimizer duy nhất.'),
    quiz('Policy hai lựa chọn có p=sigmoid(z), reward đúng/sai là 1/0. dJ/dz tại p=0,2?',
         ['0,2','0,8','0,16','1'],2,'J=p và dp/dz=p(1−p)=0,16.'),
    quiz('Có một ứng viên đúng trong bốn mẫu có bảo đảm bộ chọn trả đúng không?',
         ['Có, vì pass@4 đo selector','Không, còn phụ thuộc bộ chọn','Có, nếu tăng temperature','Luôn đúng khi checker xác định'],1,'Sự tồn tại lời giải trong tập và khả năng nhận ra lời giải là hai metric.'),
    quiz('Reward cuối chuỗi bằng 1 chứng minh điều gì về mọi bước reasoning?',
         ['Mọi bước đều đúng','Trace faithful với tính toán nội bộ','Mọi token có causal credit như nhau','Chưa chứng minh các phát biểu ấy'],3,'Outcome reward đánh giá output theo contract; cần phép kiểm riêng cho bước trung gian và faithfulness.')],
  'studio':['Dùng một task cụ thể để tách nhiệm vụ, feedback và thuật toán cập nhật.',
            'Suy J=p và gradient p(1−p), rồi giải thích vì sao baseline cố định không đổi kỳ vọng score gradient.',
            'Thiết kế phản hồi đánh lừa một checker đơn giản và đề xuất metric độc lập bắt lỗi.']
 },
 'vr-verifiers': {
  'num':'VR2','short':'Verifier: Toán · Code · Proof',
  'title':'Thiết kế Verifier: Contract, Lỗi chấm, Math/Code/Proof & Audit',
  'lede':'Đặc tả bộ chấm trước khi tối ưu nó, tách sai đáp án khỏi lỗi hệ thống và hiểu giới hạn của mỗi loại kiểm tra.',
  'learn':['Thiết kế PASS/FAIL/INVALID/ERROR và mapping reward minh bạch.',
           'Chấm số hữu tỉ không dùng eval; giải thích exact match và tolerance.',
           'Phân biệt unit-test success, proof checking, instruction checks và ngữ nghĩa thực.',
           'Lập audit checker và yêu cầu cô lập khi thực thi code chưa tin cậy.'],
  'pre':'VR1; B2 về parsing; F1 về conditional probability.',
  'next':'VR3: version dữ liệu/checker; VR6: precision, recall và base rates.',
  'lab':'rational_verifier.py','refs':['fractions','humaneval','ifeval','lean'],
  'summary':['Verifier có contract, giới hạn và phiên bản; deterministic không có nghĩa hoàn hảo.',
             'ERROR của hạ tầng khác đáp án sai; cần policy xử lý riêng.',
             'Unit tests và proof checkers chỉ bảo đảm điều protocol thực sự kiểm.'],
  'quiz':[
    quiz('Contract nhận mọi số hữu tỉ tương đương 1/2. “2/4” được chấm thế nào?',
         ['FAIL vì chưa tối giản','PASS','ERROR','Luôn INVALID'],1,'Contract này chấm giá trị, không bắt buộc hình thức tối giản.'),
    quiz('Gold answer hỏng nên được ghi thế nào trong ví dụ?',
         ['Reward 0 như model sai','Reward 1 để bỏ qua','ERROR và không âm thầm trộn vào accuracy','Xóa log'],2,'Đây là lỗi dữ liệu/chấm; cần policy retry/quarantine/dừng được công bố.'),
    quiz('a=100, atol=0,01, rtol=0,001; quy ước cộng hai hạng cho ngưỡng nào?',
         ['0,11','0,01','1,01','0,001'],0,'atol+rtol|a|=0,01+0,1=0,11.'),
    quiz('Đặt timeout cho một subprocess đã đủ để gọi là secure sandbox chưa?',
         ['Rồi, mọi rủi ro đều là thời gian','Rồi, nếu bắt exception','Chỉ cần thêm AST parse','Chưa; cần cô lập và hạn chế quyền/tài nguyên phù hợp'],3,'Timeout là một giới hạn vận hành, không thay thế mô hình cô lập code chưa tin cậy.')],
  'studio':['Giải thích bốn verdict qua một output sai giá trị, sai grammar và gold hỏng.',
            'Viết contract riêng cho phân số exact và số thực xấp xỉ; nêu trường hợp biên.',
            'Thiết kế tập audit gồm false positives, false negatives và checkpoint output mới.']
 },
 'vr-recipe': {
  'num':'VR3','short':'Dữ liệu & Recipe RLVR',
  'title':'Recipe RLVR: Cold Start, Rollout, Rejection Sampling & Chống Leakage',
  'lede':'Theo dõi checkpoint và dữ liệu qua từng giai đoạn, rồi thiết kế phép so sánh có thể diễn giải.',
  'learn':['Phân biệt recipe R1-Zero, R1 và Tülu 3 theo nguồn gốc, không coi là quy tắc phổ quát.',
           'Chia theo họ bài trước khi tạo variants/traces; giữ đúng vai trò validation/test.',
           'Ghi policy sinh, reference, template, verifier và toàn bộ chi phí tạo dữ liệu.',
           'Thiết kế ablation cold start và đo retention ngoài task được thưởng.'],
  'pre':'B4: SFT; VR1/VR2; GRPO để đọc vòng cập nhật.',
  'next':'VR4: estimator; VR5: vận hành batch; MR8: retention.',
  'lab':'recipe_manifest.py','refs':['r1','tulu'],
  'summary':['Recipe là đồ thị dữ liệu/checkpoint, không phải một tên optimizer.',
             'Chia variants sau khi sinh có thể rò cùng bài gốc sang holdout.',
             'Lợi ích pipeline cuối chưa xác định tác động riêng của từng stage.'],
  'quiz':[
    quiz('12 đề gốc, mỗi đề 5 variants: cách split nào giảm leakage cùng bài?',
         ['Random từng dòng sau khi sinh','Dùng variants test làm cold start','Chia theo đề/họ bài trước khi sinh','Giữ mọi lời giải teacher ở train bất kể nguồn'],2,'Các hậu duệ cùng bài phải ở cùng split; vẫn cần xét tương đồng giữa các họ bài.'),
    quiz('Reference policy và policy sinh rollout có bắt buộc luôn cùng checkpoint không?',
         ['Không, chúng giữ vai trò khác nhau','Có, trong mọi thuật toán','Chỉ khi reward nhị phân','Không cần lưu cả hai'],0,'Reference cho KL và behavior policy tạo dữ liệu cần được ghi riêng.'),
    quiz('Sinh 100 traces, giữ 30 làm SFT. Accounting tối thiểu cần gì?',
         ['Chỉ tokens của 30 trace','Chỉ số optimizer steps','Bỏ chi phí checker','Toàn bộ sinh/chấm, kể cả 70 trace bị loại'],3,'Data filtering không làm chi phí đã phát sinh biến mất.'),
    quiz('Điểm tăng sau RL→lọc→SFT chứng minh gì?',
         ['RL riêng lẻ tạo toàn bộ tăng','Pipeline cuối tốt hơn trên protocol đo; cần ablation để quy công từng bước','SFT không có tác động','Không cần holdout'],1,'Can thiệp nhiều bước cần đối chứng phù hợp để tách đóng góp.')],
  'studio':['Vẽ hai nhánh R1-Zero/R1 với chú thích giới hạn của nguồn lịch sử.',
            'Đặc tả family split và provenance cho mỗi trace teacher/policy.',
            'Thiết kế ablation cold start với bảng chi phí và retention metrics.']
 },
 'vr-estimators': {
  'num':'VR4','short':'RLOO · ReMax · GRPO · PPO',
  'title':'Estimator cho RLVR: RLOO, ReMax, GRPO & Vai trò của Critic',
  'lede':'Tính advantage bằng tay và chỉ rõ giả định trước khi tuyên bố hai update tương đương.',
  'learn':['Suy điều kiện baseline không đổi kỳ vọng score gradient.',
           'Tính RLOO, centered rewards và standardized group advantages.',
           'Giải thích greedy baseline của ReMax và khi nào cần detach.',
           'So PPO/GRPO bằng estimator, masks, reduction, KL và chi phí.'],
  'pre':'R3/R4; R10 về GAE; GRPO và B7.',
  'next':'U8/U19: critic map; U1: normalization; VR5: rollout và reductions.',
  'lab':'advantage_estimators.py','refs':['rloo','remax','dapo'],
  'summary':['Baseline action-independent và detached giữ nguyên kỳ vọng trong setting đã nêu.',
             'RLOO và group centering có hệ số G/(G−1); std normalization thay đổi phân tích.',
             'Reward kiểm được không tự loại bỏ vai trò critic, masks hoặc importance correction.'],
  'quiz':[
    quiz('Rewards [1,0,0,0]: RLOO advantage của phản hồi đúng là bao nhiêu?',
         ['0,75','1','√3','0'],1,'Ba phản hồi còn lại có mean 0, nên advantage là 1.'),
    quiz('Khi nào phép suy baseline cơ bản giữ kỳ vọng gradient?',
         ['Baseline được chọn theo chính reward của mẫu tùy ý','Luôn đúng dù autodiff xuyên baseline','Baseline không phụ thuộc action được lấy mẫu và được giữ cố định trong surrogate','Chỉ khi baseline bằng 0'],2,'E[b(x)∇logπ]=0 có điều kiện theo x; action-dependent baseline cần phân tích riêng.'),
    quiz('Standardize bằng std của nhóm có bảo đảm estimator không chệch cho reward thô không?',
         ['Không, mẫu số ngẫu nhiên thay weighting','Có, vì RLOO có đẳng thức đại số','Có, mọi baseline giống nhau','Chỉ cần bỏ mask'],0,'Đẳng thức RLOO với centered rewards chưa xử lý random group-std normalization.'),
    quiz('Greedy reward=1, sampled reward=0 trong ReMax nhị phân: advantage?',
         ['1','0','Không xác định','−1'],3,'A=r_sample−r_greedy=−1; mô hình có thể học bằng cách giảm các mẫu sai.')],
  'studio':['Giải thích khác biệt giữa reward, advantage và surrogate trên một batch.',
            'Tự suy RLOO=G/(G−1) nhân centered reward và nêu giả định iid cho lập luận kỳ vọng.',
            'Thiết kế đối chiếu PPO/GRPO/ReMax có tính chi phí greedy rollout, critic và group sampling.']
 },
 'vr-systems': {
  'num':'VR5','short':'Rollout · DAPO · Ổn định',
  'title':'Vận hành RLVR: Dynamic Sampling, DAPO, Length Bias & Accounting',
  'lede':'Đọc một recipe bằng phân phối dữ liệu, weighting, reward và chi phí thực tế của cả vòng rollout.',
  'learn':['Suy mixed-group probability và phân phối sau filtering.',
           'Phân loại bốn can thiệp DAPO theo tác động, tránh biến recipe thành định luật.',
           'Tính hai reduction khác nhau và xử lý masks/truncation có chủ đích.',
           'Lập dashboard và stop conditions cho resampling hoặc lỗi verifier.'],
  'pre':'VR4; A1/A2: độ khó và sampler; U3: mismatch.',
  'next':'VR6: đánh giá độc lập; FW3: đọc implementation cụ thể.',
  'lab':'rollout_accounting.py','refs':['dapo','r1'],
  'summary':['Filtering mixed groups thay distribution và có chi phí cần tính.',
             'Response mean và token mean đặt trọng số khác nhau.',
             'Theo dõi reward components, truncation và independent accuracy để đọc đúng cải thiện.'],
  'quiz':[
    quiz('G=4, p=0,5, các mẫu iid: xác suất nhóm có cả đúng và sai?',
         ['0,5','0,25','0,875','1'],2,'1−0,5⁴−0,5⁴=0,875.'),
    quiz('Losses A=[2,2], B=[1,1,1,1,1,1]: response mean / token mean?',
         ['1,5 / 1,25','1,25 / 1,5','2 / 1','Bằng nhau'],0,'(2+1)/2=1,5; tổng 10 chia 8 token=1,25.'),
    quiz('Reward tăng chỉ do format component, accuracy giữ nguyên. Kết luận?',
         ['Reasoning accuracy chắc chắn tăng','Không cần đo riêng nữa','Mọi output đúng ngữ nghĩa','Format tốt hơn theo protocol; chưa có bằng chứng accuracy tăng'],3,'Tổng reward có thể tăng do thành phần khác correctness.'),
    quiz('Sampler không lấy đủ mixed groups trong ngân sách nên làm gì?',
         ['Lặp vô hạn','Dừng/báo partial batch và toàn bộ chi phí theo policy đã định','Xóa các lần sinh thất bại khỏi log','Âm thầm thay G'],1,'Giới hạn attempts và policy partial batch phải minh bạch.')],
  'studio':['Phân loại mỗi thành phần DAPO vào dữ liệu, surrogate, weighting hoặc reward.',
            'Suy q(p) và distribution sau mixed-group filtering rồi tính hai reduction của ví dụ.',
            'Viết stop policy và dashboard giúp phân biệt checker exploitation, truncation và sampler shift.']
 },
 'vr-evaluation': {
  'num':'VR6','short':'Đánh giá RLVR & Capstone',
  'title':'Đánh giá RLVR: Verifier Audit, pass@k, Budget & Bằng chứng',
  'lede':'Chứng minh điều protocol thực sự đo được bằng checker audit, holdout độc lập và accounting đầy đủ.',
  'learn':['Tính precision/recall/FPR và giải thích base-rate effect.',
           'Phân biệt pass@k, selected accuracy và hiệu quả theo ngân sách.',
           'Chọn đơn vị uncertainty theo đề/họ bài và tách training-seed variance.',
           'Nộp một capstone có provenance, retention và failure cases.'],
  'pre':'F1; VR1–VR5; A6/MR9 về evaluation science.',
  'next':'C1: pass@k và tranh luận năng lực; MR10: research capstone.',
  'lab':'evaluation_metrics.py','refs':['passk','humaneval','tulu'],
  'summary':['FPR thấp chưa bảo đảm precision cao khi tỷ lệ đáp án đúng thấp.',
             'pass@k đo sự tồn tại lời giải; selected accuracy còn phụ thuộc bộ chọn.',
             'Báo budget, split, uncertainty, retention và giới hạn trước khi quy kết năng lực.'],
  'quiz':[
    quiz('TP=90, FP=45, FN=10, TN=855: precision?',
         ['95%','90%','5%','2/3'],3,'90/(90+45)=2/3; recall=90% và FPR=5% là hai metric khác.'),
    quiz('Hai đề có nhãn [1,0,0,0] và [0,0,0,0]. Mean pass@2?',
         ['0,125','0,25','0,5','1'],1,'Đề đầu: 1−C(3,2)/C(4,2)=0,5; đề sau=0; trung bình=0,25.'),
    quiz('100 rollout từ một đề có tương đương 100 đề độc lập không?',
         ['Không; đơn vị đề và rollout có cấu trúc phụ thuộc khác nhau','Có, nếu dùng seed khác','Có, nếu chung model','Chỉ cần xóa problem_id'],0,'Cần resampling/comparison giữ cấu trúc theo đề hoặc họ bài thích hợp.'),
    quiz('Một toy metrics lab chưa huấn luyện model hỗ trợ tuyên bố nào?',
         ['Đã tái lập R1','RLVR luôn hơn SFT','Minh họa protocol và phép tính, chưa là kết quả model training','Đã chứng minh checker hoàn hảo'],2,'Phạm vi bằng chứng cần đúng với những gì đã thực hiện.')],
  'studio':['Giải thích vì sao FPR=5% không tương đương precision=95%, bằng confusion matrix.',
            'Tính pass@1/pass@2 và selected accuracy của ví dụ, ghi giả định sampling.',
            'Lập hồ sơ capstone có audit, held-out tasks, compute accounting, retention và kết luận có thể bác bỏ.']
 }
}


def new_lessons():
    sections = read_sections('lessons.md', directory=DATA_DIR)
    sections.update(read_sections('advanced_lessons.md', directory=DATA_DIR))
    if set(sections) != set(METADATA):
        raise ValueError('RLVR prose and metadata must cover the same IDs')
    output = []
    for lesson_id, metadata in METADATA.items():
        blocks = [{'t':'meaning','why':metadata['lede'],'learn':metadata['learn'],
                   'pre':metadata['pre'],'next':metadata['next']}, *deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t':'code','title':metadata['num']+' · Lab CPU trên dữ liệu nhỏ',
             'lang':'Python · standard library',
             'prompt':'<p>Dự đoán kết quả của fixture bằng tay trước khi mở reference; đổi một điều kiện rồi giải thích phần nào thay đổi.</p>',
             'solution':(LAB_DIR / metadata['lab']).read_text(encoding='utf-8'),
             'explain':'Ví dụ giảng dạy; không phải kết quả huấn luyện LLM. Lab mới chưa được thực thi trong lần cập nhật này.'},
            {'t':'summary','items':metadata['summary']},
            {'t':'reflist','title':'Nguồn gốc và giới hạn của phương pháp',
             'items':[{'t':SOURCES[key][0],'u':SOURCES[key][1]} for key in metadata['refs']]},
            {'t':'quiz','qs':metadata['quiz']}])
        output.append({key:metadata[key] for key in ['num','short','title','lede']} |
                      {'id':lesson_id,'group':GROUP,'studioPrompts':metadata['studio'],'blocks':blocks})
    return output


def video_blocks(entries, videos):
    blocks = [{'t':'h3','x':'Học cùng video của Nathan Lambert'},
              {'t':'p','x':'Chọn video theo phần bạn đang học. Hãy thử câu hỏi trước khi xem, sau đó đối chiếu lại với công thức và giả định của bài.'}]
    for entry in entries:
        video = videos[entry['video']]
        blocks.extend([
            {'t':'reflist','title':'Nathan Lambert · '+video['label'],
             'items':[{'t':video['topic'],'u':video['url']},
                      {'t':'Slides đi kèm trên trang tác giả','u':video['slides']}]},
            {'t':'p','x':inline('**Xem để:** '+entry['why']+' **Tự kiểm tra:** '+entry['question'])}])
        if video.get('correction'):
            blocks.append({'t':'p','x':inline(video['correction'])})
    return blocks


def curriculum_data():
    videos = json.loads((DATA_DIR / 'nathan_lambert_videos.json').read_text(encoding='utf-8'))
    expansions = {lesson_id:video_blocks(entries, videos['videos'])
                  for lesson_id, entries in videos['lesson_mapping'].items()}
    expansions.setdefault('rlvr', [])[:0] = [
        {'t':'h3','x':'Trước bài tranh luận: lộ trình RLVR thực hành'},
        {'t':'p','x':inline('Bài C1 tập trung diễn giải pass@k và giới hạn bằng chứng về năng lực. Nếu mới học RLVR, hãy đi theo [VR1](lesson:vr-foundations) → [VR2](lesson:vr-verifiers) → [VR3](lesson:vr-recipe) → [VR4](lesson:vr-estimators) → [VR5](lesson:vr-systems) → [VR6](lesson:vr-evaluation), rồi quay lại tranh luận ở đây.')}]
    expansions.setdefault('roadmap', []).append({'t':'p','x':inline('Nhánh RLVR: sau R1–R4/B6 và GRPO, học [VR1–VR6](lesson:vr-foundations) để nối objective, verifier, dữ liệu, estimator, rollout và evaluation thành một thực nghiệm có thể kiểm tra.')})
    expansions.setdefault('u-value', []).append({'t':'p','x':inline('Đối chiếu [VR4](lesson:vr-estimators) khi đọc quan hệ RLOO/group centering: hệ số đại số chỉ áp dụng cho rewards chưa chia std trong nhóm. Advantage không phải thành phần duy nhất mà các pipeline PPO/GRPO/RLOO có thể khác nhau; phải kiểm cả sampling, KL, clipping, masks và reduction.')})
    all_videos = [{'t':video['label']+' · '+video['topic'],'u':video['url']}
                  for video in videos['videos'].values()]
    expansions.setdefault('resources', []).extend([
        {'t':'h3','x':'Thư viện video RLHF/post-training · Nathan Lambert'},
        {'t':'p','x':inline('Các video được gắn theo chủ đề trong bài tương ứng; danh sách dưới là mục tra cứu. Xem [trang khóa học chính thức](https://rlhfbook.com/course) để theo dõi slides và cập nhật/đính chính của tác giả. Đã đối chiếu liên kết qua trang tác giả và source được ghim; chưa xác nhận playback hoặc xem toàn bộ từng video.')},
        {'t':'reflist','title':'14 bài giảng chính và Q&A đính chính','items':all_videos}])
    corrections = json.loads((DATA_DIR / 'related_corrections.json').read_text(encoding='utf-8'))
    return {'new_lessons':new_lessons(),'expansions':expansions,'objective_corrections':OBJECTIVE_CORRECTIONS,
            'block_corrections':corrections,
            'source_read_date':'2026-12-02','lab_execution':'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform used by metadata generation; not a test runner."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    existing = {lesson['id'] for lesson in output}
    if existing.intersection(METADATA):
        raise ValueError('RLVR lessons already registered')
    insertion = next(i for i, lesson in enumerate(output) if lesson['id'] == 'rlvr')
    output[insertion:insertion] = deepcopy(data['new_lessons'])
    lookup = {lesson['id']:lesson for lesson in output}
    for correction in data['block_corrections']:
        block = lookup[correction['id']]['blocks'][correction['index']]
        if block.get(correction['field']) != correction['before']:
            raise ValueError('U8 block correction no longer matches its source')
        block[correction['field']] = deepcopy(correction['after'])
    for correction in data['objective_corrections']:
        meaning = next(b for b in lookup[correction['id']]['blocks'] if b['t']=='meaning')
        if meaning['learn'][correction['index']] != correction['before']:
            raise ValueError('U8 objective correction no longer matches its source')
        meaning['learn'][correction['index']] = correction['after']
    for lesson_id, blocks in data['expansions'].items():
        lesson = lookup[lesson_id]
        index = next((i for i,b in enumerate(lesson['blocks']) if b['t']=='quiz'),len(lesson['blocks']))
        lesson['blocks'][index:index] = deepcopy(blocks)
    for lesson in output:
        number = 0
        for block in lesson.get('blocks', []):
            if block['t'] == 'h3':
                number += 1
                block.setdefault('idx',lesson['num']+'.'+str(number))
    return output


def rlvr_html(text):
    if MARKER in text:
        return text
    payload = json.dumps(curriculum_data(), ensure_ascii=False).replace('</','<\\/')
    script = MARKER+'\nconst RLVR_CURRICULUM = '+payload+';\n'+r"""{
  const data=RLVR_CURRICULUM, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate RLVR lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='rlvr');
  if(insertion<0)throw new Error('Missing C1 insertion anchor');
  LESSONS.splice(insertion,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  for(const correction of data.block_corrections){
    const block=lookup.get(correction.id)?.blocks[correction.index];
    // Canonicalize object keys: authoring JSON key order is not a semantic difference.
    const canonical=value=>Array.isArray(value)?value.map(canonical):
      value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
    if(!block||JSON.stringify(canonical(block[correction.field]))!==JSON.stringify(canonical(correction.before)))
      throw new Error('U8 block correction no longer matches its source');
    block[correction.field]=correction.after;
  }
  for(const correction of data.objective_corrections){
    const meaning=lookup.get(correction.id)?.blocks.find(b=>b.t==='meaning');
    if(!meaning||meaning.learn[correction.index]!==correction.before)
      throw new Error('U8 objective correction no longer matches its source');
    meaning.learn[correction.index]=correction.after;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('RLVR/video mapping references missing lesson: '+id);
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
    if text.count(ANCHOR) != 1:
        raise ValueError('Missing final registration anchor for RLVR/video curriculum')
    return text.replace(ANCHOR,script+ANCHOR,1)
