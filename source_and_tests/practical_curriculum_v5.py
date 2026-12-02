"""Author the implementation-focused v5 upgrade; importing never executes lab code.

Markdown is a deliberately small trusted-authoring format: headings, paragraphs,
bullets, inline links/code/bold and single-line display formulae. All original
lesson IDs survive, so progress/notes continue to use stable identities.
"""
from copy import deepcopy
from html import escape
import json
import re

from course_paths import REPO_ROOT

DATA_DIR = REPO_ROOT / 'curriculum_data/implementation_v5'
LAB_DIR = REPO_ROOT / 'labs/implementation_v5'
MARKER = '/* Implementation curriculum · v5 · 2026-12-01 */'
ANCHOR = '// Completion counts only quiz-bearing lessons, after HS, LS and R5–R14 registration.'


def inline(text):
    # Escape authored prose first. Only the restricted markup below becomes HTML.
    value = escape(text, quote=False)
    def link(match):
        label, url = match.groups()
        if url.startswith('lesson:'):
            lesson_id = url[7:]
            if not re.fullmatch(r'[a-z0-9-]+', lesson_id):
                raise ValueError('Invalid internal lesson ID')
            return f'<a href="#" onclick="goTo(LESSONS.findIndex(l=>l.id===\'{lesson_id}\'));return false">{label}</a>'
        if not url.startswith('https://'):
            raise ValueError('Only direct HTTPS and lesson links are supported')
        return f'<a href="{escape(url, quote=True)}" target="_blank" rel="noopener">{label}</a>'
    value = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, value)
    value = re.sub(r'`([^`]+)`', r'<code>\1</code>', value)
    return re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', value)


def read_sections(filename, *, directory=DATA_DIR):
    output, current, paragraph, bullets = {}, None, [], []
    def flush():
        if paragraph:
            output[current].append({'t':'p','x':inline(' '.join(paragraph))})
            paragraph.clear()
        if bullets:
            output[current].append({'t':'ul','items':[inline(x) for x in bullets]})
            bullets.clear()
    for line in (directory / filename).read_text(encoding='utf-8').splitlines():
        if line.startswith('# '):
            if current is not None:
                flush()
            current = line[2:].strip()
            if current in output:
                raise ValueError(f'Duplicate section: {current}')
            output[current] = []
        elif current is None:
            if line.strip():
                raise ValueError('Content before lesson section')
        elif not line.strip():
            flush()
        elif line.startswith('## '):
            flush(); output[current].append({'t':'h3','x':inline(line[3:].strip())})
        elif line.startswith('$$') and line.endswith('$$'):
            flush(); output[current].append({'t':'formula','tex':line[2:-2], 'cap':'Đọc cùng định nghĩa và giả định trong phần này.'})
        elif line.startswith('- '):
            if paragraph:
                flush()
            bullets.append(line[2:])
        else:
            if bullets:
                flush()
            paragraph.append(line.strip())
    if current is not None:
        flush()
    return output


def quiz(q, opts, answer, explanation):
    return {'q':q,'opts':opts,'a':answer,'exp':explanation}


NEW_METADATA = {
 'b-calculus': {
  'num':'B7','group':'Nền tảng bổ sung','short':'Giải tích đa biến cho ML',
  'title':'Giải tích đa biến cho ML: Gradient, Chain Rule, Jacobian & Hessian',
  'lede':'Từ một thay đổi nhỏ của tham số tới gradient của loss: đọc đúng biến, shape, đường đạo hàm và giới hạn của xấp xỉ cục bộ.',
  'learn':['Phân biệt đạo hàm riêng/toàn phần và suy gradient least squares, logistic, softmax–cross-entropy.',
           'Tính JVP/VJP theo quy ước shape rõ ràng và giải thích backprop.',
           'Đọc Hessian, stationary point và điều kiện cần khi đổi đạo hàm với kỳ vọng.',
           'Thiết kế một gradient check cho hàm trơn mà giữ đúng các đại lượng cố định.'],
  'pre':'B1: vector/ma trận; N1 và F1 có thể đọc song song theo ví dụ; không cần biết framework phân tán.',
  'next':'F3/F4/F5; R3/R4; MR2 về gradient của objective có distribution phụ thuộc policy.',
  'lab':'calculus_gradients.py',
  'summary':['Gradient phải gắn với một scalar, biến và các đại lượng được giữ cố định.',
             'Backprop truyền VJP; JVP/VJP không đòi vật chất hóa mọi Jacobian.',
             'Gradient0 không chứng minh minimum; numerical check cần đúng hàm và điều kiện trơn.'],
  'quiz':[
    quiz('Logits[0,log2,0], target chỉ số1: gradient cross-entropy theo logits là gì?',
         ['[0,25;−0,5;0,25]','[0,5;−0,5;0]','[1;−1;1]','Luôn bằng0'],0,'Softmax là[¼,½,¼]; gradient p−onehot(target).'),
    quiz('g:R²→R³ có Jacobian theo quy ước của bài với shape nào?',
         ['[2,3]','[3,2]','[3,3]','Một scalar'],1,'Hàng là thành phần output, cột là input. JVP nhận vector input2 và trả vector output3.'),
    quiz('L=x²−y² tại gốc có gradient0. Kết luận nào đúng?',
         ['Đó chắc chắn là global minimum','Không cần xét hướng khác','Là stationary point nhưng Hessian có cả trị riêng dương/âm','Autograd phải sai'],2,'Hessian diag(2,−2); có hướng tăng và hướng giảm.'),
    quiz('Khi kiểm surrogate có advantage đã detach, finite differences nên làm gì?',
         ['Tính lại advantage theo mỗi perturbation bất kể đặc tả','Giữ đúng advantage cố định của surrogate đang kiểm','Bỏ qua biến đầu vào','Dùng ReLU đúng điểm0 làm oracle duy nhất'],1,'Nếu thay advantage trong perturbation, bạn đang đạo hàm một hàm khác.')],
  'studio':['Giải thích partial/total derivative qua ví dụ y=x²; chỉ rõ tại điểm nào gradient được tính.',
            'Tự suy gradient softmax–cross-entropy và JVP/VJP ở bài, rồi đổi số và so bằng phép tính tay.',
            'Thiết kế một gradient check có detach và một case không trơn; giải thích vì sao hai case cần cách diễn giải khác.'],
  'refs':[('MML — sách/tài nguyên tác giả, Chương5 Vector Calculus','https://mml-book.github.io/'),
          ('Stanford CS231n — Backpropagation','https://cs231n.github.io/optimization-2/'),
          ('PyTorch — Autograd mechanics','https://docs.pytorch.org/docs/stable/notes/autograd.html')]
 },
 'cl-kmeans': {
  'num':'CL1','group':'Nền tảng · ML cổ điển','short':'K-means & Hình học clustering',
  'title':'K-means: Objective, Hình học, Lloyd Steps & Giới hạn',
  'lede':'Tự chọn một objective cho clustering, tính một vòng bằng tay và hiểu điều thuật toán giảm được cũng như điều nó không bảo đảm.',
  'learn':['Viết objective và giải thích assignment/update cùng policy cụm rỗng.',
           'Cài Lloyd bằng NumPy, đọc trace và phân biệt local/global optimum.',
           'Phân tích feature scale, tie-breaking, outlier và giới hạn của clustering.',
           'Phân biệt K-means với GMM và learned routing trong MoE/MOPD.'],
  'pre':'B1: norm, hình chiếu; N1: objective; B7 giúp suy cập nhật mean.',
  'next':'CL2: soft assignment và latent variables; B5/MR4: routing khác mục tiêu clustering.',
  'lab':'kmeans.py',
  'summary':['Lloyd giảm objective qua hai bước tối ưu có điều kiện, không hứa global optimum.',
             'Scale feature, initialization, tie và cụm rỗng là một phần đặc tả.',
             'Cluster IDs có thể hoán vị; distortion không tự là downstream quality.'],
  'quiz':[
    quiz('Điểm[0,2,8,10], tâm ban đầu[0,8]: sau assignment và update mean, tâm/cost là gì?',
         ['[0,8],8','[1,9],4','[2,10],0','[5,5],4'],1,'Hai cụm{0,2}/{8,10}; tâm1/9 và tổng bốn bình phương khoảng cách bằng4.'),
    quiz('Vì sao lab giữ tâm khi cụm rỗng?',
         ['Để bảo đảm global optimum','Vì cụm rỗng có mean0','Để có policy xác định mà không tăng fixed-assignment cost','Vì mọi thư viện đều làm vậy'],2,'Cụm rỗng không đóng góp cost tại assignment đó. Đây là policy của lab, không khẳng định mọi thư viện giống nhau.'),
    quiz('Nhân một feature với100 có thể làm gì?',
         ['Tăng đóng góp squared-distance của nó10.000 lần','Không đổi geometry trong mọi trường hợp','Biến cluster thành class thật','Bảo đảm nghiệm tốt hơn'],0,'Distance Euclid phụ thuộc scale từng trục; cần giải thích ý nghĩa biểu diễn/metric.'),
    quiz('Hai runs có labels[0,0,1,1] và[1,1,0,0]. Chỉ từ đó có kết luận khác partition không?',
         ['Có, vì nhãn số khác','Không, có thể chỉ hoán vị tên cụm','Có, vì cost phải khác','Không thể tính cost'],1,'Tên cụm không có thứ tự ngữ nghĩa; cần so partition sau alignment và objective.')],
  'studio':['Giải thích vì sao nearest-center và mean update không tăng objective với các biến còn lại cố định.',
            'Tính tay trace8→4 của ví dụ, rồi thêm một tâm rỗng và nêu policy xử lý.',
            'Thiết kế một dataset hoặc phép scale làm K-means không còn phản ánh nhóm bạn muốn; đề xuất metric đánh giá phù hợp.'],
  'refs':[('Andrew Ng — CS229 K-means','https://cs229.stanford.edu/notes_archive/cs229-notes7a.pdf'),
          ('scikit-learn — KMeans API và defaults','https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html')]
 },
 'cl-em': {
  'num':'CL2','group':'Nền tảng · ML cổ điển','short':'Latent Variables · GMM & EM',
  'title':'Biến ẩn, Gaussian Mixtures & EM: từ Bayes đến Lower Bound',
  'lede':'Phân biệt suy posterior của biến ẩn với cập nhật tham số; hiểu vì sao exact EM tăng likelihood có điều kiện và vì sao vẫn có local optima hoặc degeneracy.',
  'learn':['Viết joint/observed likelihood và responsibilities của GMM.',
           'Tính một E-step/M-step cùng các shape và tham số cố định.',
           'Suy luận monotonicity qua ELBO với đúng điều kiện; phân biệt objective khi regularize.',
           'Chẩn đoán covariance collapse, initialization và numerical underflow.'],
  'pre':'CL1, F1/F2, M1 và B7; Gaussian density, Bayes, Jensen có thể ôn từ nguồn trong bài.',
  'next':'CL3: EM với latent states phụ thuộc thời gian; MR4: không đồng nhất mọi alternating routing với EM.',
  'lab':'gmm_em.py',
  'summary':['E-step tính posterior với tham số cũ; M-step tối ưu expected complete-data objective.',
             'Exact EM monotonic không đồng nghĩa global optimum hoặc mọi approximate update đều monotonic.',
             'Covariance degeneracy và ổn định số cần policy rõ, không có epsilon ngầm làm đổi objective.'],
  'quiz':[
    quiz('Hai component Gaussian weights½, means−1/1, variance1; với x=0, responsibilities là gì?',
         ['[1,0]','[0,1]','[½,½]','Không tính được vì thiếu label'],2,'Hai weighted densities bằng nhau; posterior assignment bằng nhau.'),
    quiz('Trong M-step, variance update quanh mean nào?',
         ['Mean mới từ weighted data','Luôn mean0','Mean của initialization bất kể update','Không cần mean'],0,'M-step giải weighted estimation với responsibilities cố định; covariance/variance tính quanh mean mới.'),
    quiz('Exact EM không giảm likelihood có nghĩa gì?',
         ['Chắc chắn tìm global optimum','Mọi neural alternating update đều có guarantee','Kết luận có điều kiện về E/M steps của cùng objective','Có thể bỏ kiểm covariance'],2,'Cần E-step/bound và M-step phù hợp. Regularizer hoặc approximation cần phân tích objective tương ứng.'),
    quiz('Một component co variance gần0 quanh một điểm, likelihood tăng rất mạnh. Có thể là gì?',
         ['Chứng minh latent class là thật','Degeneracy của Gaussian-mixture MLE tự do','Lỗi vì density không bao giờ lớn hơn1','Bằng chứng generalization hoàn hảo'],1,'Gaussian density không bị chặn trên bởi1; mixture MLE có thể bị singular covariance.')],
  'studio':['Giải thích vì sao log của tổng làm latent assignment khó, và E-step đang suy điều gì.',
            'Tính lại weighted M-step với responsibilities đã cho; phân biệt nó với responsibilities của ví dụ E-step.',
            'Thiết kế case initialization đối xứng/covariance collapse và một giải pháp có objective hoặc constraint khai báo rõ.'],
  'refs':[('Andrew Ng — GMM và EM','https://cs229.stanford.edu/notes_archive/cs229-notes7b.pdf'),
          ('Andrew Ng — EM/Jensen/monotonicity','https://cs229.stanford.edu/notes_archive/cs229-notes8.pdf'),
          ('MML — GMM notebooks của tác giả','https://mml-book.github.io/')]
 },
 'cl-hmm': {
  'num':'CL3','group':'Nền tảng · ML cổ điển','short':'HMM · Forward–Backward & Viterbi',
  'title':'Hidden Markov Models: Likelihood, Smoothing, Viterbi & Baum–Welch',
  'lede':'Một chuỗi quan sát có thể có nhiều giải thích ẩn; chọn đúng câu hỏi inference trước khi chọn sum, normalization hay max.',
  'learn':['Viết joint của discrete HMM với initial/transition/emission và độ dài cố định.',
           'Tính forward/backward, likelihood, smoothing và Viterbi theo log-space.',
           'Phân biệt marginal modes với joint MAP path bằng phản ví dụ.',
           'Đọc expected counts của Baum–Welch, sequence boundaries và giới hạn so với POMDP.'],
  'pre':'CL2; M3: Markov chain; F1: Bayes và conditional independence.',
  'next':'R12: belief của agent có action; F8/N5: đọc giả định khác giữa các mô hình chuỗi.',
  'lab':'hmm_inference.py',
  'summary':['Forward cộng paths để tính likelihood; Viterbi max/backpointers để tìm joint MAP.',
             'Smoothing dùng tương lai; marginal argmax không thay được joint best path.',
             'Baum–Welch dùng expected counts; không tạo transitions qua các chuỗi độc lập.'],
  'quiz':[
    quiz('Forward của ví dụ cho hàng cuối[0,06007;0,009546]. Observation likelihood là gì?',
         ['0,06007','0,069616','Max của hai phần tử','1 vì có thể normalize'],1,'Likelihood bằng tổng state-ending masses, không phải max hoặc tổng sau khi làm mất scaling factors.'),
    quiz('Joint masses AA0,24;AB0,36;BA0,396;BB0,004. Joint MAP và marginal modes là gì?',
         ['AA vàAA','BA vàAA','AB vàBA','BA vàBB'],1,'Tổng marginal cho A ở đầu0,6 và cuối0,636; path BA có joint mass lớn nhất0,396.'),
    quiz('Baum–Welch update transition dùng mẫu số occupancy ở đâu?',
         ['Mọi T rows kể cả row cuối không có transition','Chỉ những rows có transition sang bước tiếp theo','Chỉ token có emission lớn nhất','Không cần mẫu số'],1,'Transition counts gắn với t=1…T−1 của từng sequence; emission dùng cả T rows.'),
    quiz('Nếu likelihood observations bằng0, posterior bằng cách chia alpha*beta cho0 có hợp lệ không?',
         ['Có, chỉ cần cộng epsilon bất kỳ','Có, vì posterior luôn uniform','Không; cần báo chuỗi bất khả thi hoặc đổi model được khai báo','Chỉ cần dùng argmax'],2,'Conditioning trên sự kiện xác suất0 không được định nghĩa bởi phép chia0/0; không che bằng normalize tùy tiện.')],
  'studio':['Giải thích sum-product, max-product và filtering/smoothing qua ba câu hỏi riêng.',
            'Tính forward likelihood0,069616 và mass path AAA0,03675, rồi kiểm bằng enumeration nhỏ.',
            'Chuyển từ HMM sang một POMDP: nêu action/reward được thêm và phần inference nào còn có thể dùng lại.'],
  'refs':[('Jurafsky & Martin — Hidden Markov Models, bản thảo2026','https://web.stanford.edu/~jurafsky/slp3/A.pdf'),
          ('Stanford CS229 — EM và latent variables','https://cs229.stanford.edu/notes_archive/cs229-notes8.pdf')]
 }
}


def lab_block(filename, title, prompt=None):
    starters={'cnn_from_scratch.py':'cnn_faded.py.txt',
              'transformer_from_scratch.py':'transformer_faded.py.txt',
              'ppo_grpo_one_batch.py':'ppo_grpo_faded.py.txt'}
    block = {'t':'code','title':title,'lang':'Python · CPU reference',
            'prompt':'<p>'+inline(prompt or 'Tự giải và dự đoán trước khi mở lời giải. Code có các phép đối chiếu để bạn chủ động chạy khi muốn.')+'</p>',
            'solution':(LAB_DIR/filename).read_text(encoding='utf-8'),
            'explain':'Reference giảng dạy trên dữ liệu nhỏ; các phép kiểm trong code dành cho người học. Bản cập nhật này không chạy lab hoặc bộ test, nên không gán trạng thái PASS hay kết quả huấn luyện cho code mới.'}
    if filename in starters:
        block['starter']=(LAB_DIR/'exercises'/starters[filename]).read_text(encoding='utf-8')
        block['prompt']='<p>Ba mức: đọc đặc tả, hoàn thiện khung có chỗ trống bên dưới, rồi tự viết từ file trống trước khi xem reference. Khung là bài tập chưa hoàn chỉnh; lời giải đầy đủ nằm sau nút mở.</p>'
    return block


def new_lessons():
    sections=read_sections('new_lessons.md')
    output=[]
    for lesson_id,m in NEW_METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[lesson_id])]
        blocks.extend([lab_block(m['lab'],f"Lab {m['num']} · {m['short']}"),
                       {'t':'summary','items':m['summary']},
                       {'t':'reflist','title':'Nguồn gốc và phần đọc tiếp','items':[{'t':title,'u':url} for title,url in m['refs']]},
                       {'t':'quiz','qs':m['quiz']}])
        number=0
        for block in blocks:
            if block['t']=='h3':
                number+=1;block['idx']=m['num']+'.'+str(number)
        output.append({k:m[k] for k in ['num','group','short','title','lede']} |
                      {'id':lesson_id,'studioPrompts':m['studio'],'blocks':blocks})
    return output


# Topic-specific prompts replace the old studio only where the new practice changes its goal.
STUDIOS = {
 'roadmap':['Tự giải sáu câu diagnostic; ghi bằng chứng và mức trợ giúp thay vì một nhãn mastery.',
            'Dựng prerequisite path cho một kỹ năng đang thiếu và giải thích mỗi cạnh phụ thuộc.',
            'Chọn một artifact độc lập sau khoảng giãn để kiểm tra chuyển giao, rồi điều chỉnh đường học.'],
 'b-linalg':['Giải thích projection và residual trực giao bằng ví dụ a=(1,2), b=(2,0).',
             'Suy least squares từ gradient và phân biệt full rank/null space; không mặc định nghịch đảo AᵀA.',
             'Đổi feature scale hoặc rank rồi dự đoán prediction/coefficients; nối giới hạn không gian con tới LoRA.'],
 'g1-prob':['Từ bốn thành công/một thất bại, phân biệt likelihood, posterior và Monte Carlo error.',
            'Với prior Beta(2,2), tự tính posterior và mean trước khi lấy mẫu.',
            'Thiết kế một báo cáo tách uncertainty về p khỏi sai số xấp xỉ posterior mean.'],
 'b-token':['Giải thích UTF-8/Unicode normalization, BPE và special-token renderer là những hợp đồng khác nhau.',
            'Tính IDs/targets/mask sau shifting của ví dụ và bits/byte từ tổng NLL.',
            'Theo tokenizer ở nanochat SHA đã ghim; tạo một case tiếng Việt/marker text và một phép đối chiếu có điều kiện.'],
 'n-dl':['Giải thích cross-correlation, weight sharing và giới hạn equivariance theo stride/boundary.',
         'Tự suy gradient patch/kernel và hoàn thiện bản faded mà không chép reference.',
         'Thiết kế case ảnh không vuông, overlap hoặc max-pool tie để bắt một lỗi axis/accumulation.'],
 'g1-attn':['Giải thích từng trục của QKᵀ và vì sao softmax theo keys, scale theo Dh.',
            'Tự dựng rectangular causal mask khi có cache và một chunk nhiều token.',
            'Tạo phép so full-prefix/cache và future perturbation; phân biệt correctness với throughput.'],
 'g1-block':['Giải thích residual/pre-norm, RoPE và GQA qua shapes/cache thay vì nhớ tên.',
             'Đếm cache theo Hkv và tự suy position offset/weight tying của lab.',
             'Đối chiếu TinyGPT với nanochat tại SHA; chọn một khác biệt để thiết kế ablation có kiểm soát.'],
 'n-llm':['Theo một batch từ IDs tới shifted labels/logits/loss; giải thích từng tầng.',
          'Viết mini-GPT từ đặc tả, kiểm causal/cache/checkpoint và chẩn đoán overfit một batch.',
          'Đọc một chặng nanochat ở commit cố định và viết bảng khác biệt với reference của khóa.'],
 'g1-sampling':['Phân biệt attention mask, response/action mask và target supervision mask.',
                'Tự dịch inputs/targets/masks đúng một lần theo hợp đồng API.',
                'Thiết kế lỗi role/tool-token alignment và nói log-prob behavior nào cần lưu khi rollout.'],
 'rl-ppo':['Giải thích bốn case clipping bằng dấu advantage và ratio, không nói hard-bound policy.',
           'Tính batch worksheet loss0,05 cùng masks/reduction rồi suy các nhánh gradient.',
           'Đổi độ dài hoặc std convention và thiết kế cách phân biệt thay objective với lỗi code.'],
 'grpo':['Giải thích trade-off critic cost/group rollout trong ngữ cảnh DeepSeekMath.',
         'Từ score term dựng advantage, ratio, clip, mask, reduction, KL với convention rõ ràng.',
         'So worksheet và hàm verl được ghim ở singleton/std; thiết kế controlled comparison khi critic hữu ích.'],
 'sys-scaling':['Phân biệt N-sweep, D-sweep và iso-compute; nêu đơn vị loss/tokenizer.',
                'Fit c+a(N/Nref)^−alpha trên một tập cấu hình và dự đoán các cấu hình held-out.',
                'Thiết kế protocol đo uncertainty/provenance; nêu một kết luận không thể rút từ synthetic fixture.'],
 'fw-post':['Theo sample/token/weight version từ rollout đến reward, advantage, update và sync.',
            'Map một nhánh trainer verl SHA cố định tới hàm/shape/mask/reduction thực tế.',
            'Tạo failure case group/mask/behavior log-prob; phân biệt local fixture với upstream GPU integration.'],
 'learning-science':['Mô tả một mẩu kiến thức bằng cơ chế, ví dụ và assumption trước khi xin hint AI.',
                     'Phản biện câu sai về PPO clipping bằng một counterexample tính được.',
                     'Lập nhiệm vụ transfer không trợ giúp sau khoảng giãn và ghi bằng chứng theo năm mặt năng lực.'],
 'learning-science-lab':['Phân biệt làm được khi có reference với làm độc lập qua task cụ thể.',
                         'Thiết kế feedback cho một lỗi shape/mask hoặc estimator thay vì tự gắn nhãn yếu/mạnh.',
                         'Làm delayed task với dữ kiện mới, ghi assistance và giới hạn của self-assessment.'],
 'resources':['Chọn một đề phỏng vấn cơ chế và tự giải trước khi xem phần đáp án.',
              'Viết implementation hoặc phép tính đầy đủ, nêu assumptions và một lỗi có thể gặp.',
              'Trả lời follow-up đổi dữ kiện; tự chấm từng mặt bằng evidence, không suy tỷ lệ đỗ.'],
 'g7-capstone':['Chọn một failure mode cụ thể và giải thích vì sao artifact nhỏ có thể kiểm được nó.',
                'Lập baseline/ablation/budget/provenance trước khi chạy project đã chọn.',
                'Viết một kết luận giới hạn đúng cùng alternative explanation và cách tái hiện.'],
 'mr9':['Phân biệt synthetic fixture, CPU toy execution và LLM experiment từ provenance.',
        'Thiết kế paired evaluation và tách problem sampling/training seed uncertainty.',
        'Rà một report có NOT_RUN và ngăn việc gán kết quả snapshot cũ cho source mới.'],
 'mr10':['Từ failure mode viết câu hỏi có thể bác bỏ và artifact tối thiểu.',
         'Map từng claim chính tới config/data/code/results; giữ results chưa chạy ở đúng trạng thái.',
         'Soạn technical write-up có baseline, alternative explanation, limitations và lệnh tái hiện.']
}

LAB_ATTACHMENTS = {
 'b-linalg':('linear_algebra_probability.py','Lab · Projection, posterior và Monte Carlo'),
 'b-token':('tokenizer_contracts.py','Lab · UTF-8 và target-mask contract'),
 'n-dl':('cnn_from_scratch.py','Lab CPU · CNN forward/backward từ tensor nhỏ'),
 'n-llm':('transformer_from_scratch.py','Lab CPU · Mini-GPT, RoPE/GQA & KV cache'),
 'grpo':('ppo_grpo_one_batch.py','Worksheet · Một batch PPO/GRPO có đáp án tay'),
 'sys-scaling':('scaling_analysis.py','Lab phân tích · Synthetic fixture & held-out configurations'),
 'fw-post':('framework_trace.py','Lab · Local framework payload trace, không chạy upstream'),
 'mr10':('research_portfolio.py','Project starter · Ba TOY artifacts có provenance')
}


def curriculum_data():
    expansions={}
    for filename in ['p0_content.md','p1_content.md','research_content.md']:
        for lesson_id,blocks in read_sections(filename).items():
            expansions.setdefault(lesson_id,[]).extend(blocks)
    for lesson_id,(filename,title) in LAB_ATTACHMENTS.items():
        expansions[lesson_id].append(lab_block(filename,title))
    bank=json.loads((DATA_DIR/'interview_bank.json').read_text(encoding='utf-8'))
    for q in bank['questions']:
        expansions['resources'].extend([
            {'t':'h3','x':q['id']+' · '+q['title']},
            {'t':'p','x':'<b>Trọng tâm luyện:</b> '+inline(', '.join(q.get('roles',[])))},
            {'t':'p','x':'<b>Tự thử trước:</b> '+inline(q['prompt'])},
            {'t':'note','title':'Đối chiếu sau khi đã thử','x':inline(q['solution'])},
            {'t':'p','x':'<b>Đổi giả định:</b> '+inline(q['follow_up'])},
            {'t':'ul','items':['Bằng chứng cần nhìn thấy: '+inline(x) for x in q['evidence']]}
        ])
    pins=json.loads((DATA_DIR/'source_pins.json').read_text(encoding='utf-8'))
    repo_urls={row['repo']:row['url'] for row in pins['repositories']}
    for lesson_id,repository in [('b-token','karpathy/nanochat'),('n-llm','karpathy/nanochat'),('sys-inference','karpathy/nanochat'),('fw-post','verl-project/verl')]:
        expansions[lesson_id].append({'t':'reflist','title':'Source snapshot cho phần thực hành',
                                    'items':[{'t':repository+' · SHA snapshot đọc source','u':repo_urls[repository],
                                              'd':'Đối chiếu source/metadata; không phải chứng nhận upstream training đã chạy.'}]})
    for lesson_id,refs in {
        'n-dl':[('CS231n · Convolutional networks','https://cs231n.github.io/convolutional-networks/'),
                ('CS231n · Backpropagation','https://cs231n.github.io/optimization-2/')],
        'b-linalg':[('MIT 18.06 · Gilbert Strang','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/')],
    }.items():
        expansions[lesson_id].append({'t':'reflist','title':'Đọc tiếp cho phần thực hành',
                                    'items':[{'t':title,'u':url} for title,url in refs]})
    expansions['fw-post'].append({'t':'reflist','title':'Framework để đối chiếu phạm vi',
        'items':[{'t':repo,'u':repo_urls[repo]} for repo in ['THUDM/slime','radixark/miles','hiyouga/LlamaFactory']]})
    return {'new_lessons':new_lessons(),'expansions':expansions,'studios':STUDIOS,
            'lab_execution':'NOT_RUN_AT_USER_REQUEST','source_read_date':'2026-12-01'}


def apply_to_catalogue(catalogue):
    """Pure authoring transform for CSV/docs, not a browser or a test runner."""
    output=deepcopy(catalogue)
    data=curriculum_data()
    anchor=next(i for i,l in enumerate(output) if l['id']=='b-reward')
    output[anchor+1:anchor+1]=deepcopy(data['new_lessons'])
    lookup={l['id']:l for l in output}
    for lesson_id,blocks in data['expansions'].items():
        lesson=lookup[lesson_id]
        index=next((i for i,b in enumerate(lesson['blocks']) if b['t']=='quiz'),len(lesson['blocks']))
        lesson['blocks'][index:index]=deepcopy(blocks)
    for lesson_id,prompts in data['studios'].items():
        lookup[lesson_id]['studioPrompts']=prompts
    for lesson in output:
        n=0
        for block in lesson.get('blocks',[]):
            if block['t']=='h3':
                n+=1
                if 'idx' not in block:
                    block['idx']=lesson['num']+'.'+str(n)
    return output


def practical_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst PRACTICAL_CURRICULUM = '+payload+';\n'+r"""{
  const data=PRACTICAL_CURRICULUM;
  const existing=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(existing.has(lesson.id))throw new Error('Duplicate implementation lesson: '+lesson.id);
    existing.add(lesson.id);
  }
  const insertion=LESSONS.findIndex(l=>l.id==='b-reward');
  if(insertion<0)throw new Error('Missing B6 insertion anchor');
  LESSONS.splice(insertion+1,0,...data.new_lessons);
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Implementation practice references missing lesson: '+id);
    let index=lesson.blocks.findIndex(b=>b.t==='quiz');
    if(index<0)index=lesson.blocks.length;
    lesson.blocks.splice(index,0,...blocks);
  }
  for(const [id,prompts] of Object.entries(data.studios)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Implementation studio references missing lesson: '+id);
    lesson.studioPrompts=prompts;
  }
  for(const lesson of LESSONS){
    let n=0;
    for(const block of lesson.blocks||[])if(block.t==='h3'){
      ++n;
      if(!Object.prototype.hasOwnProperty.call(block,'idx'))block.idx=lesson.num+'.'+n;
    }
  }
}

"""
    if text.count(ANCHOR)!=1:
        raise ValueError('Missing final registration anchor for implementation curriculum')
    return text.replace(ANCHOR,script+ANCHOR,1)
