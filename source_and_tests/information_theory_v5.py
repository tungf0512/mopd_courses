"""Information-theory authoring transform;lab sources are embedded as text only."""
from copy import deepcopy
import json
from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/information_theory_v5'
LAB_DIR = REPO_ROOT / 'labs/information_theory_v5'
MARKER = '/* Information Theory foundations · v5 · 2026-12-03 */'
SOURCES = {
 'measures':('Polyanskiy & Wu · MIT6.441 chapter1,entropy/divergence/differential entropy','https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/2243edffb30f57181ed97dcb77691580_MIT6_441S16_chapter_1.pdf'),
 'mutual':('Polyanskiy & Wu · MIT6.441 chapter2,conditional divergence/MI/data processing','https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf'),
 'variational':('Polyanskiy & Wu · MIT6.441 chapter3,sufficiency and Donsker–Varadhan','https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/486b7d83cc428acf75b74323ecafcc11_MIT6_441S16_chapter_3.pdf'),
 'geometry':('Polyanskiy & Wu · MIT6.441 chapter4,local divergence and Fisher information','https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/62759bed38f742cf4ed72f344ba40a3e_MIT6_441S16_chapter_4.pdf'),
 'coding':('Polyanskiy & Wu · MIT6.441 chapter6,Kraft/prefix coding and length bounds','https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/67d8e68cd8fda55366e3f9f0a9465c17_MIT6_441S16_chapter_6.pdf'),
 'rate':('Polyanskiy & Wu · MIT6.441 chapter5,stationary finite-alphabet entropy rate','https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/b208f091f76052d60eda895dc8d13e97_MIT6_441S16_chapter_5.pdf'),
 'fdiv':('Polyanskiy & Wu · f-divergences,zeros,processing,Pinsker and local expansions','https://people.lids.mit.edu/yp/homepage/data/LN_fdiv.pdf'),
 'proper':('Gneiting & Raftery · strictly proper scoring rules and logarithmic score','https://sites.stat.washington.edu/raftery/Research/PDF/Gneiting2007jasa.pdf'),
 'js':('Endres & Schindelin · symmetric JS/square-root metric,normalization convention','https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/1591/Endres2003-IEEETransInfTheory49-NewMetric.pdf?sequence=1'),
 'vi':('Blei et al. · variational inference and ELBO/evidence/posterior decomposition','https://arxiv.org/pdf/1601.00670'),
 'estimation':('Paninski · finite-data estimation of entropy and mutual information','https://www.cns.nyu.edu/pub/lcv/paninski-infoEst-2003.pdf'),
 'ce-api':('PyTorch2.15 CrossEntropyLoss · logits,target modes,validity and reduction','https://docs.pytorch.org/docs/2.15/generated/torch.nn.CrossEntropyLoss.html'),
 'kl-api':('PyTorch2.15 KLDivLoss · log-space,target direction and reduction','https://docs.pytorch.org/docs/2.15/generated/torch.nn.KLDivLoss.html'),
 'logsoftmax':('PyTorch2.15 log_softmax · stable combined operation and axis','https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.log_softmax.html'),
 'entropy-rl':('Cui et al. · §2.6/3,empirical entropy/reward scope and update-dependent dynamics','https://arxiv.org/html/2505.22617v1'),
}


def spec(num,short,title,lede,learn,pre,next_step,lab,refs,summary,questions,studio):
    return dict(num=num,short=short,title=title,lede=lede,learn=learn,pre=pre,
                next=next_step,lab=lab,refs=refs,summary=summary,
                quiz=[quiz(*q) for q in questions],studio=studio)


METADATA = {
 'it-coding':spec('IT1','Surprisal · Coding · Units',
 'Information và Entropy: Surprisal, Units, Prefix Codes & Compression',
 'Theo random variable,log base và coding contract trước khi gọi entropy là lượng kiến thức.',
 ['Tính surprisal/entropy và đổi bit/nat.','Suy max-entropy bound trên finite alphabet.',
  'Theo prefix code/Kraft và average-length bounds.','Tách ideal coding cost,integer code và semantic correctness.'],
 'F1/F2,PB1;TK3 units/text events.','IT2 dependence;IT3 expected log-loss;IT7 precision.',
 'coding_entropy.py',['measures','coding'],
 ['Entropy là expected surprisal theo distribution,không correctness hoặc sample surprisal.',
  'Prefix/Kraft và finite codeword lengths cần coding assumptions.',
  'Cross-entropy là ideal/asymptotic mismatched cost;actual code có rounding/overhead.'],
 [
 ('p=(1/2,1/4,1/4),log2:entropy?', ['1.5 bits','2 bits','ln2 nats','0'],0,'Weighted surprisals1,2,2 cho1.5 bits.'),
 ('Codewords0,10,11 có Kraft sum?', ['.5','1','1.5','2'],1,'2^-1+2^-2+2^-2=1.'),
 ('Finite alphabet K,Shannon entropy maximum ở đâu?', ['Point mass','Mọi distribution','Uniform,với H=logK','Ở negative probabilities'],2,'D(p||uniform)=logK−H(p)≥0.'),
 ('H(p,q) có luôn bằng byte size của mọi prefix-code implementation?', ['Có','Có nếu dùng LM','Có nếu target normalized','Không;ideal cost khác integer/framing/overhead contract'],3,'Coding interpretation cần scale/precision/overhead assumptions.')],
 ['Giải thích information/surprisal/entropy/correctness bằng ba outcomes.',
  'Tính1.5 bits,Kraft1,uniform ideal cost và block overhead bound.',
  'Nộp random variable/support/distribution/log base/code type/length/precision và actual metric.']),
 'it-dependence':spec('IT2','Joint · Conditional · MI · DPI',
 'Nhiều Biến Ngẫu Nhiên: Joint Entropy, Conditional Entropy, MI & Data Processing',
 'Tự suy chain rules từ joint table và giữ rõ conditioning average/Markov assumptions.',
 ['Suy entropy chain rule mà không cần independence.','Tính copy/independent/XOR examples.',
  'Tách pointwise và average conditioning/MI.','Suy DPI và sufficiency theo joint law.'],
 'IT1/F2,PB1 conditional laws.','IT4 processing;IT8 sequence chain rules;RM3 mixture interpretation.',
 'joint_information.py',['measures','mutual','variational'],
 ['H(Y|X) là average theo X;không là một conditioning value tùy ý.',
  'MI=KL(joint||product),không là causal effect.',
  'CMI có thể lớn hơn MI;DPI cần đúng Markov channel và inputs.'],
 [
 ('X fair,Y=X:H(X,Y)?', ['2 bits','1 bit','0','Không xác định'],1,'Chỉ có00 và11,mỗi outcome.5.'),
 ('X,Y independent fair,Z=XOR:I(X;Z),I(X;Z|Y)?', ['1,0','1,1','0,1 bits','0,0'],2,'Biết Y và Z xác định X,dù X,Z độc lập marginal.'),
 ('H(Y|X)≤H(Y) có suy H(Y|X=x)≤H(Y) với mọi x?', ['Có','Có nếu finite','Có nếu có MI','Không;inequality là averaged statement'],3,'Rare-group toy cho conditional1 bit lớn hơn marginal≈.544.'),
 ('Muốn áp I(X;Z)≤I(X;Y) theo DPI cần gì?', ['X→Y→Z Markov contract phù hợp','Chỉ cùng tensor shape','Chỉ Z ít chiều hơn','Chỉ model deterministic'],0,'Side inputs có thể phá Markov chain được giả định.')],
 ['Giải thích joint/conditional/MI bằng copy bits và một common-cause caveat.',
  'Tính XOR conditional information và rare-group1/.25/.544 bits.',
  'Nộp joint variables/law/conditioning averages/Markov graph/side inputs và claimed dependence.']),
 'it-logloss':spec('IT3','Proper Score · Targets · Gradient',
 'Cross-Entropy Đúng Nghĩa: Proper Log-loss, Target Mass, BCE & Reduction',
 'Phân biệt population risk,empirical labels và computational graph của target.',
 ['Tính entropy floor và excess log-loss.','Suy proper-score optimum và fixed-target equivalence.',
  'Tính mass*q−target gradient.','Tách categorical/Bernoulli events,smoothing và API layout/reduction.'],
 'F2,IT1,BP2;SF1 and KD1 đã có MLE/temperature.','IT4 support;IT9 numeric/API contracts;SF3 denominator.',
 'proper_logloss.py',['proper','ce-api'],
 ['Expected log-loss proper trong declared probability space,chưa là finite-data/optimizer guarantee.',
  'CE−KL=H(target) chỉ là gradient constant khi target cố định.',
  'Target normalization,event space,class weighting/masks và reduction định nghĩa objective.'],
 [
 ('p(.75,.25),q(.5,.5):CE và entropy target khoảng bao nhiêu nat?', ['.5623,.6931','.1308,0','.6931,.5623','0,0'],2,'CE ln2;target entropy≈.562335;gapKL≈.130812.'),
 ('Fixed target weights(2,0),softmaxq(.5,.5):logit gradient?', ['(-1.5,.5)','(-.5,.5)','(0,0)','(-1,1)'],3,'Sumtarget2 nên2q−t,không q−t.'),
 ('Khi target=p_theta và prediction=p_theta,CE so KL có gì?', ['CE=H(p_theta) có thể đổi,KL luôn0','Cả hai luôn0','Gradients luôn giống','Không có graph'],0,'Fixed-target condition không còn đúng nếu differentiate target.'),
 ('K sigmoid BCE labels có mặc nhiên là cùng sample space với K-class softmax?', ['Có','Không;factorized binary labels khác one categorical outcome','Chỉ cần cùng shape','Luôn cùng normalization'],1,'Có thể có nhiều binary labels cùng1;categorical probabilities cộng1.')],
 ['Giải thích expected proper score khác train accuracy/calibration guarantee.',
  'Tính CE/H/KL fixture và gradients theo normalized/unnormalized targets.',
  'Nộp target source/mass/graph,event space,weights/logits/layout/masks và reduction.']),
 'it-relative-entropy':spec('IT4','Support · Gibbs · TV · Bounds',
 'KL Divergence từ Định Nghĩa: Support, Nonnegativity, Asymmetry & Bounds',
 'Giữ đúng support và outcome space khi dùng log-ratios hoặc một KL bound.',
 ['Suy Jensen proof qua support p.','Phân biệt finite/countable support và integrability.',
  'Tính asymmetric/negative-term examples.','Nối KL với TV/event bounds và processing limits.'],
 'F2/IT1/IT2,PB1.','IT5 divergences/geometry;IT8 sequence support;SD8 importance ratios.',
 'relative_entropy.py',['measures','mutual','fdiv'],
 ['KL nonnegative theo expectation;individual terms có thể âm.',
  'Positive denominator on p-support cần thiết;infinite spaces còn cần integrability.',
  'Pinsker với natural logs chặn absolute event differences,không mọi relative/task errors.'],
 [
 ('p=(1,0),q=(.5,.5):sum q trên support p?', ['1','.75','0','.5'],3,'Support p chỉ có event đầu;Jensen bước này là log.5,không log1.'),
 ('D(p||q),D(q||p) trong toy ấy?', ['ln2,∞','∞,ln2','0,0','ln2,ln2'],0,'Reverse có q mass tại nơi p0.'),
 ('Countably infinite alphabet,q>0 trên p-support có đủ KL finite?', ['Có','Không;expected log-ratio có thể diverge','Chỉ cần normalized','Có nếu p cũng positive'],1,'Tail/integrability là điều kiện riêng ngoài no support zeros.'),
 ('Pinsker với natural-log KL cho bound nào?', ['TV≤KL²','TV≥sqrt(KL/2)','TV≤sqrt(KL/2)','Mọi rewards giống nhau'],2,'Bound probability absolute trên same outcome space;cần assumptions khác cho unbounded rewards.')],
 ['Giải thích support/infinity/negative samples/nonnegative expected sum bằng một point distribution.',
  'Suy Jensen quaS,tính KL/TV và dựng positive infinite-tail counterexample.',
  'Nộp direction/roles/log base/support/integrability/outcome map và bound được diễn giải.']),
 'it-divergences':spec('IT5','JS · f-divergence · Fisher',
 'So Sánh Distributions: Jensen–Shannon, f-Divergences & Local Fisher Geometry',
 'Quan sát một token giúp ta đoán nguồn sinh chính xác hơn đến đâu? Tính Jensen–Shannon theo hai cách và đối chiếu với KL.',
 ['Tính JS qua hai KL và qua entropy.','Giải thích cận theo trọng số trộn và phân biệt JS với căn của JS.',
  'Suy giới hạn KL sau khi chuẩn hóa và đạo hàm theo logit.','Nhận biết khi nào dùng được xấp xỉ Fisher.'],
 'IT2 về thông tin tương hỗ, IT4 về KL và CA2 về Taylor.','IT6 về biểu diễn biến phân, IT8 về chuỗi token và KD3 về trộn phân phối.',
 'divergence_geometry.py',['mutual','fdiv','geometry','js'],
 ['JS đo lượng thông tin token tiết lộ về nguồn. Hãy trộn xác suất rồi tính hai KL hướng về hỗn hợp.',
  'JS đều nằm từ 0 đến 1 bit. Căn của JS đều là khoảng cách metric.',
  'Giới hạn KL cần chia đúng hệ số. Khi so cả câu, xác suất nguồn có thể đổi sau mỗi token.',
  'Gần một phân phối dương cố định, JS đều xấp xỉ một phần tư KL với cùng cơ số log.'],
 [
 ('Hai nguồn tách biệt, trộn đều và dùng log tự nhiên. JS bằng bao nhiêu?', ['ln 2','∞','0','2'],0,'Cả hai KL hướng về hỗn hợp đều bằng ln 2.'),
 ('Đổi chỗ P và Q. Làm thế nào để luôn giữ nguyên JS có trọng số?', ['Giữ nguyên λ bất kỳ','Đổi λ thành 1−λ','Đổi cơ số log','Lấy căn'],1,'Trọng số phải đi cùng nguồn tương ứng.'),
 ('Trên tập hữu hạn với xác suất dương, khi λ tiến về 0 thì JS và JS/λ lần lượt tiến về đâu?', ['KL và 0','∞ và ∞','0 và D(P‖Q)','D(Q‖P) và 1'],2,'M tiến về Q và D(Q‖M) giảm theo bậc hai của λ.'),
 ('Bernoulli θ=0,5 thay đổi một lượng δ nhỏ. Hạng đầu của KL theo nat là gì?', ['δ','δ²/2','4δ','2δ²'],3,'Fisher bằng 4 nên ½Fδ² bằng 2δ².'),
 ('P(A)=0,8 và Q(A)=0,2 trên hai kết quả. Trộn đều thì JS gần bao nhiêu nat?', ['0,8318','0,1927','0,6931','0,8'],1,'M đều. Mỗi KL tới M bằng 0,8 ln 1,6 + 0,2 ln 0,4.'),
 ('Cả hai nguồn đều tung đồng xu cân bằng. Xem kết quả tiết lộ bao nhiêu bit về nguồn?', ['0','0,5','1','2'],0,'H(X) và H(X|B) cùng bằng 1 bit. Hiệu bằng 0.'),
 ('SciPy jensenshannon với base=2 trả 0,6. JS bằng bao nhiêu bit?', ['0,6','0,3','0,36','1,2'],2,'Hàm trả căn của JS nên bình phương 0,6.'),
 ('Chọn nguồn đều một lần cho cả câu. P(A)=0,8 và Q(A)=0,2. Sau A, dùng trọng số nào cho P khi dự đoán token kế?', ['0,2','0,5','1','0,8'],3,'Theo Bayes, xác suất nguồn P sau A là 0,5 × 0,8 / 0,5 = 0,8.'),
 ('Khi Qⱼ tiến về 0 với Pⱼ dương và λ cố định trong (0,1), gradient JS theo logit zⱼ thế nào?', ['Tiến về −Pⱼ','Tiến về 0','Tăng vô hạn','Bằng ln 2'],1,'Qⱼ ln Qⱼ tiến về 0 và KL tới hỗn hợp bị chặn.')],
 ['Giải thích vì sao hai nguồn rất ngẫu nhiên vẫn có thể cho JS bằng 0.',
  'Tính JS cho hai đồng xu lệch 80/20 và 20/80 bằng cả KL lẫn entropy.',
  'So sánh trộn một lần cho cả câu với trộn lại ở mỗi token. Dùng Bayes để tìm trọng số sau token đầu.']),
 'it-variational':spec('IT6','Log Partition · Gibbs · ELBO',
 'Góc Nhìn Biến Phân: KL, Exponential Tilt, Maximum Entropy & ELBO',
 'Tự khai triển tilted distribution để nối log-partition,reward-KL và posterior approximation.',
 ['Suy variational KL bound và tight function.','Tính partition/exponential tilt.',
  'Nêu Gibbs/max-entropy constraints và policy-family limits.','Suy evidence/ELBO/posterior gap với support conditions.'],
 'IT3/IT4,PB1/BP3;CL2 latent-variable background.','HF3 reward-KL;IT7 continuous constraints;IT9 finite estimates.',
 'variational_identities.py',['variational','vi'],
 ['Variational identity cần domain/expectations;restricted critic thường chỉ cho population lower bound.',
  'Gibbs optimum là distribution-space solution theo fixed base/reward.',
  'ELBO gap là KL tới posterior,khác prior hoặc teacher/student KL.'],
 [
 ('Base(.5,.5),f=(ln3,0):Z và tilted distribution?', ['1,(.5,.5)','2,(.75,.25)','3,(1,0)','4,(.75,.25)'],1,'Unnormalized masses1.5,.5,tổng2.'),
 ('Donsker–Varadhan tight f trên finite positive support có dạng nào?', ['p−q','logp+logq','log(p/q)+constant','Một constant luôn đủ'],2,'Exponential tilt của q thành p.'),
 ('Prior(.5,.5),likelihood(.8,.2):evidence và posterior?', ['.4,(.5,.5)','.8,(.8,.2)','.5,(.5,.5)','.5,(.8,.2)'],3,'Joint masses.4,.1 và normalizer.5.'),
 ('ELBO gap trong finite-support valid setting là gì?', ['KL(variational||posterior)','KL(posterior||prior) luôn','Entropy prior','Accuracy gap'],0,'log evidence=ELBO+KL(v||posterior);posterior approximation family quyết định tightness.')],
 ['Giải thích exponential tilt/variational bound/ELBO bằng distributions có hai outcomes.',
  'Suy partition2,KL.130812 và ELBO−.916291,gap.223144.',
  'Nộp optimization variable,base/evidence/posterior,support,integrability,critic/family và finite-sample limits.']),
 'it-continuous':spec('IT7','Density · Units · Precision · KL',
 'Information Liên Tục: Differential Entropy, Quantization & Coordinate Invariance',
 'Giữ density measure,units và precision để hiểu entropy âm và KL không đổi tọa độ.',
 ['Tách density,point mass và bin probabilities.','Suy differential entropy dưới transforms/precision.',
  'Tính Gaussian KL bằng moments.','Nêu singular-measure và continuous-MI caveats.'],
 'PB3,IT1/IT4;LA2 covariance.','R11 continuous policies;IT9 measurement;SD1 output representation.',
 'continuous_information.py',['measures','fdiv'],
 ['Differential entropy có thể âm/phụ thuộc units;không là exact-real code length.',
  'KL invariant qua cùng bijective map;quantization/coarse-graining khác.',
  'Densities cần same reference measure và positive-variance/singularity scope.'],
 [
 ('Uniform(0,.5):differential entropy natural log?', ['ln2','0','−ln2','2'],2,'Density2 nên−∫f logf=−ln2.'),
 ('Cùng source,bins aligned width1/8:discrete bin entropy?', ['−ln2','ln8','0','ln4'],3,'Bốn bins đều nhau,h+ln8=ln4 trong toy này.'),
 ('Scale cả hai Gaussian coordinates cùng5:KL thay thế nào?', ['Giữ nguyên dưới invertible common map','Cộngln5','Nhân5','Luôn0'],0,'Jacobian cancels;entropy riêng từng distribution lại tăngln5.'),
 ('P=N(0,1),Q=N(1,4):KL(P||Q) nats?', ['2−ln2','ln2−.25','ln2+.25','0'],1,'Standard deviations1/2:ln2+(1+1)/8−.5.')],
 ['Giải thích entropy âm và units/precision bằng uniform width.5.',
  'Tính bin entropyln4,Gaussian.443147/reverse1.306853 và common-scale invariance.',
  'Nộp reference measure/density/event/coordinates/Jacobian/precision/singularity và integrability.']),
 'it-sequences':spec('IT8','Conditional Chains · Prefix Law',
 'Entropy và KL Trên Chuỗi: Chain Rule, Prefix Occupancy, EOS & Reductions',
 'Theo distribution ngoài conditional divergence để phân biệt token matching với sequence expectation.',
 ['Suy finite-horizon entropy/KL chain rules.','Tính exact joint và occupancy-weighted conditional terms.',
  'Phân biệt action/prefix/prompt randomness và behavior.','Theo EOS/cap/length reductions theo declared outcome protocol.'],
 'IT2/IT4,SD1/SD8,KD1/PG4.','MR2 estimator taxonomy;IT9 dashboard interpretation.',
 'sequence_chain_rules.py',['mutual','variational','rate'],
 ['SequenceKL(P||Q) dùng conditional P||Q tại prefixes theo P.',
  'Full action sum exact ở fixed prefix chưa exact population/prefix expectation.',
  'EOS/prompt/length protocol quyết định outcome space và reductions.'],
 [
 ('Trong chain D(Psequence||Qsequence),prefixes được weighted theo ai?', ['P occupancy','Q occupancy luôn','Uniform mọi prefix','Một fixed dataset bất kỳ'],0,'Expectation gốc theo P,không tự thay visitation distribution.'),
 ('Toy second-step KL tạiA .143841,P(A)=.75,B contribution0:expected contribution?', ['.071921','.107881','.143841','.75'],1,'Weight theoP:.75*.143841≈.107881.'),
 ('Joint toyKL bằng khoảng bao nhiêu nat?', ['.130812','.143841','.238693','0'],2,'FirstKL.130812 cộngsecond.107881.'),
 ('Full-vocabulary KL tại sampled prefix loại bỏ noise nào?', ['Mọi prompt noise','Mọi rollout noise','Mọi numerical error','Action-sampling noise tại prefix cố định,nếu probabilities đúng/đầy đủ'],3,'Prefix/prompt expectation và estimator gradients vẫn là vấn đề riêng.')],
 ['Giải thích sequence KL khác mean token KL dưới arbitrary prefixes.',
  'Tính bốn joint masses,chainKL.238693 và entropy1.255482.',
  'Nộp prompt/prefix/action policies,horizon/EOS/support,importance weights và sum/mean denominator.']),
 'it-measurement':spec('IT9','Estimation · Numerics · API · RL',
 'Đo Entropy, Cross-Entropy và KL: Estimators, Log-space, Reductions & Dynamics',
 'Biết con số nào được tính exact,estimated hoặc thay đổi bởi representation và state weights.',
 ['Tách surprisal,exact conditional entropy và plug-in entropy.','Tính finite-sample bias và mixture gap.',
  'Theo log-space/support/smoothing và KLDivLoss direction/reduction.','Suy update-dependent entropy và report metric contract.'],
 'IT1–IT8,SD3/SD8,PG4;U4 empirical context.','RM3 uncertainty;U4 entropy dynamics;project reporting.',
 'information_measurement.py',['estimation','ce-api','kl-api','logsoftmax','entropy-rl'],
 ['Nonlinear entropy estimation khác sample mean log-loss;bias statements có sampling assumptions.',
  'API input=logq,target=p maps to KL(p||q);batchmean chưa là valid-token mean trên[B,T,V].',
  'Entropy change phụ thuộc logits displacement và state weighting;không universal monotone law.'],
 [
 ('Fair coin,n2 iid draws:expected plug-in histogram entropy bits?', ['1','0','2','.5'],3,'AA/BB cho0,AB/BA cho1,mỗi ordered sample pair.25.'),
 ('Hai prefixes deterministic(1,0)/(0,1),equal weights:meanH và H(mean)?', ['0,ln2','ln2,0','ln2,ln2','0,0'],0,'Mixture uncertainty khác conditional randomness.'),
 ('KLDivLoss2.15 input=logq,target=p,sumclasses:direction nào?', ['KL(q||p)','KL(p||q)','JS(p,q)','CE(q,p)'],1,'Pointwise p*(logp−logq);argument names không thay math direction.'),
 ('Fixed softmax state,small logit displacementDelta z:first-orderDeltaH?', ['Luôn âm','Luôn−etaCov(logp,A) mọi optimizer','−Cov_p(logp,Delta z)','Luôn0'],2,'Replace displacement bằng advantage chỉ khi update contract cho phép.')],
 ['Giải thích một entropy dashboard đang đo histogram,surprisal,conditional entropy hay mixture.',
  'Liệt kê coin bias.5,mixture gapln2,reduction denominators và opposite logit entropy rates.',
  'Nộp distribution/context/base/estimator/support/dtype/API mapping/reductions/update/state weighting và limits.']),
}


def new_lessons():
    sections={}
    for filename in ['foundations.md','divergences.md','measurement.md']:
        part=read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate information-theory prose ID')
        sections.update(part)
    if set(sections)!=set(METADATA):
        raise ValueError('Information-theory prose/metadata mismatch')
    output=[]
    for id,m in METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[id])]
        blocks.extend([
          {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
           'prompt':'<p>Tính tay trước khi mở reference. Nêu distribution,log base và assumptions,đổi một điều kiện rồi giải thích kết quả.</p>',
           'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
           'explain':'Finite sums/analytic fixtures;không là model/API execution,statistical experiment hoặc training đã xác minh.'},
          {'t':'summary','items':m['summary']},
          {'t':'reflist','title':'Primary sources và versioned API scope','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
          {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']}|{'id':id,'group':'Information Theory · Entropy,Cross-Entropy và KL','studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    messages={
      'roadmap':'Sau F2: [IT1](lesson:it-coding) → [IT2](lesson:it-dependence) → [IT3](lesson:it-logloss) → [IT4](lesson:it-relative-entropy) → [IT5](lesson:it-divergences) → [IT6](lesson:it-variational) → [IT7](lesson:it-continuous) → [IT8](lesson:it-sequences) → [IT9](lesson:it-measurement).',
      'resources':'Nhánh [IT1–IT9](lesson:it-coding) nối coding/MI/proper log-loss với support/geometry/variational/continuous/sequence information và metric estimation contracts.',
      'g1-info':'[IT1](lesson:it-coding)/[IT2](lesson:it-dependence) giải coding và joint/conditional/MI; [IT3](lesson:it-logloss) suy proper log-loss/targets; [IT4](lesson:it-relative-entropy) → [IT5](lesson:it-divergences) → [IT6](lesson:it-variational) đào sâu KL/JS/geometry/variational. [IT7](lesson:it-continuous)/[IT8](lesson:it-sequences)/[IT9](lesson:it-measurement) giữ đúng measures,occupancy và estimator/reduction.',
      'kl':'[IT4](lesson:it-relative-entropy) suy support/Jensen/TV; [IT5](lesson:it-divergences) ghi weighted-JS limits/local smoothness; [IT6](lesson:it-variational) nối log-partition/ELBO; [IT8](lesson:it-sequences) suy sequence chain rule với prefix weights đúng.',
      'u-entropy':'[IT1](lesson:it-coding) tách entropy khỏi correctness; [IT8](lesson:it-sequences) theo prefix/length weights; [IT9](lesson:it-measurement) tách conditional/mixture/estimated entropy và suy logit-direction covariance.',
      'pb-density':'[IT7](lesson:it-continuous) nối differential entropy với quantization/precision,GaussianKL và singular measures; [IT4](lesson:it-relative-entropy) giải integrability ngoài finite vocabulary.',
      'kd-distributions':'[IT3](lesson:it-logloss) mở rộng fixed-target CE/KL thành proper-score,target mass/BCE/reduction; [IT8](lesson:it-sequences) suy chain rule qua prefix occupancy.',
      'pg-kl-gradients':'[IT4](lesson:it-relative-entropy) giữ support/integrability; [IT8](lesson:it-sequences) giữ occupancy của sequenceKL; [IT9](lesson:it-measurement) ghi API direction/log-space/reduction.Graph gradient vẫn theo bài PG4 này.',
      'rm-uncertainty':'[IT2](lesson:it-dependence) giải MI/CMI chain rules; [IT5](lesson:it-divergences) diễn giải JS là mixture-index information; [IT9](lesson:it-measurement) tách mean entropy với entropy of mean.',
      'sft-objective':'[IT3](lesson:it-logloss) suy proper score,target mass và categorical/Bernoulli event spaces; [IT9](lesson:it-measurement) giữ logit/logprob/API reduction semantics.',
      'sd-sequences':'[IT8](lesson:it-sequences) thêm entropy/KL chain rule cho same-horizon/same-EOS protocol; [IT1](lesson:it-coding) đặt likelihood cost trong coding contract.',
      'sd-protocol':'[IT9](lesson:it-measurement) phân biệt exact action sum,sample surprisal,histogram và mixture quantities; [IT4](lesson:it-relative-entropy) nối support với event bounds.',
      'cl-em':'[IT6](lesson:it-variational) suy evidence=ELBO+KL(v||posterior) bằng fixture finite,phân biệt tight identity với restricted-family optimization.',
      'hf-objective':'[IT6](lesson:it-variational) suy exponential tilt/Gibbs từ log-partition; [IT4](lesson:it-relative-entropy) ghi support và bounded-expectation scope.',
    }
    expansions={id:[{'t':'p','x':inline(message)}] for id,message in messages.items()}
    expansions['u-entropy'].extend([
      {'t':'h3','x':'Suy derivative trước khi thay một update rule'},
      {'t':'p','x':inline('Với p=softmax(z),dH/dz_j=−p_j(logp_j−E_p logp). Dot với Delta z rồi nhóm centering terms cho dH=−Cov_p(logp,Delta z). Formula nói fixed-state local geometry,không phải theorem mọi reward-improving update phải làm entropy giảm. Nếu tham số theta chung qua states,lấy Delta z từ actual forward change hoặc chain Jacobian theo update;không xem mỗi logit là independent parameter khi architecture không như vậy.')},
      {'t':'p','x':inline('Ví dụ p=(0,8;0,2),direction Delta z=epsilon*(1,0) cho derivative−0,16ln4*epsilon;direction epsilon*(0,1) cho dấu ngược. Tại p=(0,5;0,5),gradient entropy theo logits bằng0,nhưng finite nonconstant displacement làm entropy nhỏ hơn maximum ở bậc hai. Đây là lý do first-order prediction0 không hứa finite-step change0. Lab IT9 ghi hai analytic direction rates mà không chạy optimizer.')},
      {'t':'p','x':inline('Nếu report mean entropy qua rollout states đổi giữa hai checkpoints,metric change có cả conditional policy change và thay state weights. Entropy của mean distribution còn có mixture information khác mean conditional entropy. Với hai states deterministic ra hai tokens khác nhau,mean conditional entropy0 nhưng aggregate entropyln2. Vì vậy tăng entropy dashboard có thể do đổi prompts,lengths hoặc sampling transforms,chưa chứng minh raw policy explore tốt hơn. IT8/IT9 nêu artifact weights và measurement definitions. Modern entropy-control results cần được đánh giá trên task/reward,budget và decoder cụ thể thay vì dùng một entropy scalar làm proxy chung cho mọi skill.')},
    ])
    return {'new_lessons':new_lessons(),'insertions':[{'after':'g1-info','ids':list(METADATA)}],
            'expansions':expansions,
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}

def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Information theory lessons already registered')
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
            raise ValueError('Stale Information theory correction: '+change['lesson_id'])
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


def information_theory_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst INFORMATION_THEORY_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=INFORMATION_THEORY_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Information theory lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Information theory insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Information theory correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Information theory correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Information theory expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Information theory foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
