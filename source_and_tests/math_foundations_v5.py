"""Linear algebra, probability and calculus authoring; lab bodies stay source text."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/math_foundations_v5'
LAB_DIR = REPO_ROOT / 'labs/math_foundations_v5'
MARKER = '/* Linear Algebra Probability Calculus foundations · v5 · 2026-12-03 */'
SOURCES = {
 'spaces':('MML · §2.4–2.7, spaces/basis/rank/linear maps','https://mml-book.github.io/book/mml-book.pdf#page=41'),
 'projection':('MML · §3.8, orthogonal projections','https://mml-book.github.io/book/mml-book.pdf#page=87'),
 'spectrum':('MML · §4.2–4.6, spectra and low-rank approximation','https://mml-book.github.io/book/mml-book.pdf#page=111'),
 'pca':('MML · Chapter 10, centered PCA and reconstruction','https://mml-book.github.io/book/mml-book.pdf#page=323'),
 'probability':('MML · §6.1–6.5, probability, moments and independence','https://mml-book.github.io/book/mml-book.pdf#page=178'),
 'transform':('MML · §6.7, change of variables/inverse transform','https://mml-book.github.io/book/mml-book.pdf#page=220'),
 'moments':('Yen-Chi Chen · UW STAT512, conditional expectation/total variance','https://faculty.washington.edu/yenchic/20A_stat512/Lec4_conditional.html'),
 'limits':('Kosuke Imai · Convergence, Theorems 1/8/9, moments/LLN/CLT','https://imai.fas.harvard.edu/teaching/files/Convergence.pdf'),
 'condition':('Nick Higham · condition number depends on problem/data/norm','https://nhigham.com/2020/03/19/what-is-a-condition-number/'),
 'derivative':('OpenStax · §3.1, derivative as a limit','https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative'),
 'integral':('OpenStax · §5.3, fundamental theorem of calculus','https://openstax.org/books/calculus-volume-1/pages/5-3-the-fundamental-theorem-of-calculus'),
 'taylor':('MML · §5.7–5.8, Hessian and Taylor approximation','https://mml-book.github.io/book/mml-book.pdf#page=170'),
 'convex':('Boyd & Vandenberghe · §3.1, §4.2, convexity/optimality','https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf'),
 'mcgrad':('Mohamed et al. · Monte Carlo Gradient Estimation, assumptions/estimators','https://jmlr.org/papers/v21/19-346.html'),
}


def spec(num, short, title, lede, learn, pre, next_step, lab, refs, summary, questions, studio):
    return dict(num=num, short=short, title=title, lede=lede, learn=learn, pre=pre,
                next=next_step, lab=lab, refs=refs, summary=summary,
                quiz=[quiz(*q) for q in questions], studio=studio)


METADATA = {
 'la-spaces':spec('LA1','Spaces · Rank · Systems',
  'Không gian Tuyến tính: Basis, Rank–Nullity, Ánh xạ & Nghiệm Hệ phương trình',
  'Theo domain/codomain để phân biệt số tọa độ với số hướng hành vi độc lập.',
  ['Giải thích subspace, span, independence, basis và coordinates.', 'Theo columns/composition/transposes bằng shapes.',
   'Dùng bốn không gian và rank–nullity để mô tả nghiệm.', 'Tách injective/surjective/inverse và tính nhất quán của hệ.'],
  'B1; đại số phổ thông và ký hiệu tổng.', 'LA2 projection/least squares; LA3 spectra; EM1 ID/row mappings.',
  'spaces_systems.py',['spaces'],
  ['Coordinates phụ thuộc basis; affine layer có bias không là linear map thuần túy.',
   'Rank và null space giải thích tính duy nhất; đếm equations/parameters chưa đủ.',
   'Inverse hai phía cần square full rank; batch-row convention dùng transpose đúng.'],
  [
   ('A có shape2×3, rank2. Nullity và uniqueness của Ax=b khi có nghiệm?', ['Nullity1, không duy nhất','Nullity0, luôn duy nhất','Nullity2','Không xác định được nullity'],0,'Rank–nullity dùng số cột3:3−2=1; thêm null direction giữ prediction.'),
   ('Vector(3,7) theo basis columns(1,2),(0,1) có coordinates?', ['(3,7)','(3,1)','(1,3)','(7,3)'],1,'3(1,2)+1(0,1)=(3,7).'),
   ('Tập x1+x2=1 là gì?', ['Linear subspace','Null space','Affine set, không là subspace qua gốc','Toàn R2'],2,'Nó không chứa vector0 và không đóng dưới scalar multiplication.'),
   ('A full column rank và b ngoài Col(A): điều gì đúng?', ['Có inverse hai phía','Có nghiệm exact duy nhất','Không có least squares','Không có nghiệm exact; least squares coefficients vẫn duy nhất'],3,'Khả năng fit exact và uniqueness là hai câu hỏi khác.')],
  ['Giải thích bốn không gian của một rectangular matrix bằng input/output directions.',
   'Giải A=[[1,2,0],[0,0,1]],b=(3,4), tìm null direction và đổi basis fixture.',
   'Nộp shapes/convention/rank/consistency/uniqueness cùng một counterexample số phương trình.']),
 'la-projection':spec('LA2','Projection · Least Squares · Ridge',
  'Projection và Least Squares: Trực giao, QR, Pseudoinverse & Ridge',
  'Tách prediction tối ưu, nghiệm hệ số và phương pháp tính trước khi chọn solver.',
  ['Suy normal equations từ orthogonality của residual.', 'Phân biệt QᵀQ và QQᵀ cho basis không vuông.',
   'Tính minimum-norm fit và ridge trên một hệ rộng.', 'Phân biệt metric/objective changes với numerical algorithm.'],
  'B1/LA1, B7 gradient hồi quy; CA1 nếu cần ôn derivative.', 'LA3 SVD/conditioning; CL1 geometry; SF4 low-rank updates.',
  'projections_ridge.py',['projection','spectrum','condition'],
  ['Prediction projection là duy nhất; coefficients có thể khác bởi null direction.',
   'Pseudoinverse chọn minimum Euclidean norm; ridge đổi objective.', 'Normal equations hữu ích về toán nhưng không là chỉ dẫn luôn tạo inverse.'],
  [
   ('A=[1,1],b=2: minimum Euclidean norm exact fit?', ['(0,2)','(1,1)','(2,0)','Mọi nghiệm cùng norm'],1,'Norm²=2(t−1)²+2 đạt min tại t1.'),
   ('Thin Q có orthonormal columns. QQᵀ là gì?', ['Identity mọi trường hợp','Inverse A','Projector lên Col(Q)','Zero'],2,'QᵀQ=I nhưng QQᵀ chỉ identity trên column space.'),
   ('Ridge lambda2 cho A=[1,1],b=2 có coefficients và prediction?', ['(1,1),2','(2,2),4','(0,0),0','(1/2,1/2),1'],3,'Mỗi coefficient2/(2+lambda); regularization đổi objective.'),
   ('Khi A full column rank, kappa2(AᵀA) bằng?', ['kappa2(A)²','kappa2(A)','1','det(A)'],0,'Singular values bị bình phương trong Gram matrix.')],
  ['Giải thích vì sao residual vuông góc Col(A) và prediction có thể duy nhất khi coefficients không duy nhất.',
   'Tính projection a=(1,2),b=(2,0), P²/Pᵀ và hệ rộng với/không ridge.',
   'Nộp objective/metric/reduction/rank/tolerance/regularizer, phân loại thay bài toán và thay thuật toán.']),
 'la-spectrum':spec('LA3','SVD · PCA · Conditioning',
  'Spectrum và Hình học Số: PSD, SVD, PCA, Low Rank & Condition Number',
  'Đọc các hướng giữ/mất và độ nhạy của bài toán mà không đồng nhất chúng với task quality.',
  ['Tách eigendecomposition của symmetric matrix với SVD tổng quát.', 'Kiểm PSD bằng quadratic forms và assumptions.',
   'Tính low-rank error và centered PCA theo đúng metric.', 'Dựng perturbation example và tách conditioning/stability.'],
  'B1/LA1/LA2; PB2 covariance có thể đọc song song.', 'CA2 quadratic GD; CL1 feature metrics; EM2 representation geometry.',
  'spectrum_pca.py',['spectrum','pca','condition'],
  ['PSD xét mọi directions, không phải mọi entries dương.', 'Truncated SVD tối ưu rank≤k theo Frobenius/spectral norms, chưa là task guarantee.',
   'PCA cần centering/units; condition number cần problem/norm/rank scope.'],
  [
   ('A=[[1,2],[2,1]]: entries dương có bảo đảm PSD không?', ['Có vì symmetric','Có vì diagonal dương','Không; v=(1,−1) cho vᵀAv=−2','Chỉ cần determinant khác0'],2,'Có eigenvalue−1 nên indefinite.'),
   ('Centered PCA toy (±2,0),(0,±1), covariance denominator n: PC1 ratio?', ['1/2','9/10','1','4/5'],3,'Covariance diagonal2,1/2; fraction2/2.5=0.8.'),
   ('A=diag(3,1), rank-one SVD truncation có Frobenius error?', ['1','3','0','10'],0,'Bỏ một singular value1 nên squared error1.'),
   ('A symmetric indefinite: signed lambda_max/lambda_min có luôn là kappa2 không?', ['Có','Không; cần singular-value/norm definition, SPD mới dùng positive eigenvalue ratio','Chỉ cần diagonal dương','Kappa có thể âm'],1,'Condition number theo norm không âm và phụ thuộc rank/problem.')],
  ['Giải thích eigen/stretch, PSD và conditioning bằng ba matrices có shape2×2.',
   'Tính SVD/PCA fixtures, scale feature2 và perturb rhs của diag(1,1e−6).',
   'Nộp symmetry/rank/metric/centering/scaling/solver tolerance và reconstruction/task errors riêng.']),
 'pb-events':spec('PB1','Events · Joint · Conditioning',
  'Xác suất từ Gốc: Events, Joint/Marginal, Bayes, Independence & Selection',
  'Đặt đúng outcome space và thông tin được biết trước khi thay số vào Bayes.',
  ['Theo random variable và distribution từ sample space.', 'Tính joint/marginal/conditional và Bayes có base rate.',
   'Phân biệt independence, disjointness và covariance0.', 'Dựng conditional-independence/selection counterexamples.'],
  'F1 nhập môn; số học và ký hiệu tập hợp.', 'PB2 moments/estimators; PB3 continuous distributions; HF1 selection/data.',
  'events_conditioning.py',['probability','moments'],
  ['Không gian các giá trị có thể không đồng xác suất dù outcomes gốc đồng xác suất.',
   'Conditional cần denominator/support và observation protocol rõ.', 'Zero covariance và conditional independence không thay independence vô điều kiện.'],
  [
   ('Hai fair independent bits; biết ít nhất một là1. P(cả hai1)?', ['1/3','1/2','1/4','1'],0,'Conditioning giữ ba equally likely outcomes01,10,11.'),
   ('Prevalence1%, sensitivity90%, false-positive10%: posterior khi positive?', ['90%','1/12≈8.33%','50%','99%'],1,'True-positive mass.009, false-positive mass.099; ratio.009/.108.'),
   ('X uniform{−1,0,1},Y=X²,Cov0: độc lập chưa?', ['Rồi vì covariance0','Rồi vì meanX0','Chưa; biết X xác định Y','Chỉ phụ thuộc khi có noise'],2,'P(Y0|X0)=1 khác marginal1/3.'),
   ('Hai events disjoint có probability dương có độc lập không?', ['Có vì không ảnh hưởng nhau','Luôn','Tùy tên events','Không; joint0 khác tích probabilities dương'],3,'Disjoint và independent là hai definitions khác.')],
  ['Giải thích joint/marginal/conditional, likelihood/posterior bằng một sampling story.',
   'Tính two-coins/base-rate và hai counterexamples independence/selection.',
   'Nộp outcome/support/conditioning/selection protocol rồi chỉ rõ denominator của mỗi xác suất.']),
 'pb-moments':spec('PB2','Moments · Estimators · Limits',
  'Kỳ vọng và Ước lượng: Covariance, Tower Law, Total Variance, LLN/CLT & IS',
  'Phân biệt một population quantity, estimator và uncertainty của estimator.',
  ['Suy affine covariance, tower law và total variance.', 'Tính dependence effect và squared-risk decomposition.',
   'Nêu bias/variance/MSE cùng assumptions LLN/CLT/SE.', 'Phân biệt ordinary IS, self-normalized IS và ESS diagnostics.'],
  'F1/PB1, B1; M1/M2 mở rộng distributions/concentration.', 'CA3 gradients of expectations; PG3 group statistics; MR9 evaluation.',
  'moments_estimators.py',['probability','moments','limits'],
  ['Dependence có thể tăng hoặc giảm variance so với iid baseline.', 'LLN/CLT/SE cần moment/sampling conditions; confidence không là posterior mặc định.',
   'Unbiasedness không bảo đảm finite variance; SNIS/ESS cần scope riêng.'],
  [
   ('Easy/hard equally likely, success probabilities.8/.2. Total Bernoulli variance?', ['.16','.25=.16+.09','.09','.5'],1,'Within variance.16, between conditional means variance.09.'),
   ('Y=−X,mean0,VarX1. Var((X+Y)/2)?', ['1','1/2','0','2'],2,'Negative dependence có thể triệt tiêu noise hoàn toàn.'),
   ('p(1).9,q(1).5,fX=X. One-sample self-normalized IS có expectation?', ['.9','1.8','.81','.5'],3,'Một sample weight tự triệt tiêu nên estimator bằng X~q.'),
   ('CLT iid finite variance dương nói gì?', ['Standardized sample-mean error hội tụ theo distribution tới N(0,1)','Mọi sample mean exact Gaussian ở mọi n','n30 luôn đủ','Population phải Normal'],0,'LLN và CLT không là một finite-n exact-law statement.')],
  ['Giải thích population/data/estimator và within/between uncertainty theo conditioning variable.',
   'Tính total variance, correlation-average, MSE và finite IS/SNIS examples.',
   'Nộp estimand/sampling units/dependence/moments/estimator/interval procedure.']),
 'pb-density':spec('PB3','Density · Transform · Sampling',
  'Biến Liên tục: PDF/CDF, Jacobian, Gaussian Transforms & Đơn vị Entropy',
  'Giữ probability mass của event khi đổi coordinates; đừng đọc density như point probability.',
  ['Tách PMF/PDF/CDF/atoms và conditional density.', 'Suy một/hai-branch change of variables và determinant correction.',
   'Theo affine Gaussian/inverse-CDF sampler và rank conditions.', 'Phân biệt differential entropy và KL invariance.'],
  'PB1/PB2; CA1 integral, B7 Jacobian, LA3 covariance/rank.', 'CA3 pathwise gradient; R11/SAC continuous-action densities; F2 entropy units.',
  'density_transforms.py',['probability','transform','integral'],
  ['Density có thể >1; point probability của absolutely continuous variable bằng0.', 'Change-of-variable dùng absolute inverse Jacobian và đủ branches.',
   'Differential entropy phụ thuộc units; KL invariant dưới cùng smooth bijection.'],
  [
   ('Uniform(0,1/2): density và P(X=1/4)?', ['1/2,1/2','2,2','2,0','0,0'],2,'Integral của density trên interval mới cho mass; single point có mass0.'),
   ('X uniform(−1,1),Y=X². Density tại y=1/4?', ['1/2','2','1/4','1'],3,'Hai branches mỗi contribution1/(4sqrt(y)), tổng1/(2sqrt(y))=1.'),
   ('Y=2X+1, X uniform(0,1). Density trên(1,3)?', ['1/2','1','2','3'],0,'Inverse derivative1/2 giữ full mass1.'),
   ('Scale một continuous variable Y=3X: entropy shift khi tồn tại?', ['0','log3','−log3','Luôn entropy không âm'],1,'Differential entropy đổi theo log absolute volume scale.')],
  ['Giải thích mass/density/CDF và why units matter bằng uniform và mixed atom example.',
   'Suy affine/square inverse branches, Gaussian covariance và inverse Exponential CDF.',
   'Nộp support/reference units/invertibility/branches/Jacobian và probability event được bảo toàn.']),
 'ca-limits':spec('CA1','Limits · Derivatives · Integrals',
  'Giải tích Một biến: Giới hạn, Liên tục, Đạo hàm, Tích phân & FTC',
  'Xây rate-of-change và accumulation trước khi dùng gradient như một ký hiệu.',
  ['Phân biệt limit/value/continuity/differentiability.', 'Suy derivative từ quotient và theo product/chain rule.',
   'Đọc definite integral có dấu/units và FTC có conditions.', 'Tách finite approximations khỏi proof và numerical stability.'],
  'Đại số phổ thông, hàm số; có thể đọc trước B7.', 'B7 multivariate derivatives; CA2 curvature; CA3 integration/gradient interchange; PB3 densities.',
  'limits_integrals.py',['derivative','integral','taylor'],
  ['Continuity chưa đủ differentiability; software kink convention không tạo classical derivative.',
   'FTC nối integration/derivative dưới assumptions, upper-bound chain factor vẫn cần.', 'Finite-difference/grid examples không là proof limit hoặc universal numerical recipe.'],
  [
   ('(x²−1)/(x−1),x khác1: limit tại1 và original value tại1?', ['2,không định nghĩa','Không có limit,2','1,1','0,0'],0,'Rút gọn cho neighborhood khác điểm; extension là quyết định thêm.'),
   ('|x| tại0 có classical derivative không?', ['Có vì liên tục','Không; slopes trái−1,phải1','Có luôn bằng0','Chỉ cần autograd trả0'],1,'Continuity và differentiability khác nhau.'),
   ('F(x)=integral0 đến x² của t dt. F′(x)?', ['x²','x','2x³','x³/2'],2,'FTC cho integrand tại x² nhân upper-bound derivative2x.'),
   ('Midpoint rule x² trên[0,1],hai bins cho gì so với exact integral?', ['1/3 chính xác','1/2 thay vì1','0 thay vì1/3','5/16 thay vì1/3'],3,'Midpoints1/4,3/4; sum squares times bin width1/2 là5/16.')],
  ['Giải thích limit, continuity, derivative và tích lũy có dấu bằng một polynomial và một kink.',
   'Tính quotient của x², midpoint sums và FTC với upper limit x².',
   'Nộp domain/assumptions/units/exact identity/approximation rule và điều chưa được numerical table chứng minh.']),
 'ca-curvature':spec('CA2','Taylor · Convexity · Constraints',
  'Độ cong và Tối ưu: Taylor, Hessian, Convexity, Bước GD & Constraints',
  'Chọn đúng điều kiện để chuyển từ local derivative sang kết luận tối ưu.',
  ['Đọc second-order Taylor và stationary/minimum/saddle distinctions.', 'Tách PSD tại một điểm với convexity/strong convexity.',
   'Tính quadratic step/rate conditions và coordinate effects.', 'Dùng feasible directions/Lagrange multiplier trên equality constraint.'],
  'B7, LA1/LA3, CA1; F4 cho optimizer context.', 'F4 steps/preconditioning; SF4 parameterization; RM multi-objective constraints.',
  'curvature_constraints.py',['taylor','convex','condition'],
  ['Gradient0 hoặc PSD Hessian tại một điểm chưa đủ kết luận minimum/global convexity.', 'Step bound2/L ở đây thuộc SPD quadratic fixed-step setting.',
   'Boundary/constraints/metric thay các directions và điều kiện tối ưu.'],
  [
   ('Gradient0,Hessian0 tại0 đủ phân biệt x⁴ và−x⁴ không?', ['Đủ,đều minimum','Không; một minimum,một maximum','Đủ,đều maximum','Đều saddle'],1,'Higher-order behavior có thể quyết định khi Hessian suy biến.'),
   ('SPD quadratic H=diag(1,4),fixed GD: interval hội tụ mọi start?', ['eta>0 bất kỳ','0<eta<2','0<eta<1/2','eta=1/2 luôn giảm strict'],2,'Cần |1−eta lambda|<1 cho mọi eigenmode.'),
   ('Min x²+y² subject x+y=1: solution và unconstrained gradient?', ['(0,0),(0,0)','(1,0),(0,0)','(1,1),(0,0)','(1/2,1/2),(1,1)'],3,'Gradient vuông góc feasible tangent; không cần gradient toàn không gian0.'),
   ('Hessian PSD everywhere trên open convex domain của hàm C² cho gì?', ['Convexity; khác PSD chỉ tại một điểm','Strong convexity luôn','Unique attained minimizer luôn','Mọi optimizer hội tụ'],0,'Cần domain và quantifier mọi điểm; existence/rate là các câu hỏi khác.')],
  ['Giải thích local/global/minimum/saddle/convexity bằng quartic và quadratic examples.',
   'Tính exact Taylor, hai GD steps và equality-constrained minimum.',
   'Nộp objective/domain/metric/smoothness/constraints và phạm vi của kết luận convergence.']),
 'ca-expectations':spec('CA3','Expectation · Boundaries · Gradient',
  'Đạo hàm Kỳ vọng: Product Rule, Leibniz Boundaries, Score & Pathwise',
  'Tìm đủ paths và boundary terms trước khi so estimator variance.',
  ['Suy direct/distribution terms trên finite fixed support.', 'Nêu sufficient differentiation-under-integral conditions.',
   'Tính moving-boundary counterexample và reparameterized equivalent.', 'Phân tích discrete threshold, variance và baseline assumptions.'],
  'CA1/B7, PB1–PB3, F3; LA1 shapes.', 'F3/MR2 estimator vs surrogate; PG3 baselines; KD2 OPD gradients.',
  'expectation_derivatives.py',['mcgrad','integral','transform'],
  ['fθ và pθ có thể cùng đóng derivative; zero scalar value chưa là zero gradient.', 'Support motion mang boundary terms; fixed-U differentiability chưa đủ interchange.',
   'Pathwise/score identities và variance/baseline guarantees đều có assumptions.'],
  [
   ('X~Bernoulli(sigmoid theta),f=theta X: derivative E[f]?', ['Chỉ p','Chỉ theta p(1−p)','p+theta p(1−p)','0'],2,'Product rule có direct và sampling-distribution terms.'),
   ('X~Uniform(0,theta),E[X]: interior derivative và boundary term?', ['1/2,0','0,1/2','−1/2,0','−1/2,+1'],3,'Tổng+1/2; interior-score shortcut bỏ upper-bound motion.'),
   ('X=1[U<p]: fixed-U derivative0 hầu khắp có chứng minh dE[X]/dp0 không?', ['Không; threshold motion làm interchange không hợp lệ như vậy','Có vì autograd','Có nếu seed cố định','Mọi gradient đều không tồn tại'],0,'Expectation bằngp nên derivative1; sampler path cần regularity phù hợp.'),
   ('Reparameterization có luôn variance thấp hơn score-function không?', ['Luôn','Không; phụ thuộc integrand/distribution/coordinates/control variates','Chỉ phụ thuộc sample count','Luôn bằng nhau'],1,'Khả năng dùng estimator và variance ordering là hai câu hỏi khác.')],
  ['Giải thích direct/distribution/boundary/pathwise terms bằng một sum và một integral.',
   'Suy Bernoulli thetaX, Uniform moving support và Gaussian squared moment derivatives.',
   'Nộp J/support/integrand/fixed factors/interchange justification và graph/surrogate được đạo hàm.']),
}


def new_lessons():
    sections = {}
    for filename in ['linear_algebra.md','probability.md','calculus.md']:
        part = read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate math prose ID')
        sections.update(part)
    if set(sections) != set(METADATA):
        raise ValueError('Math prose/metadata mismatch')
    groups={'LA':'Đại số Tuyến tính · Không gian và Hình học', 'PB':'Xác suất · Biến ngẫu nhiên và Ước lượng', 'CA':'Giải tích · Giới hạn và Tối ưu'}
    output=[]
    for id,m in METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[id])]
        blocks.extend([
          {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
           'prompt':'<p>Tự tính trước khi mở reference. Đổi một assumption và giải thích kết luận nào còn đúng.</p>',
           'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
           'explain':'Fixtures hữu hạn và công thức tự suy; không là runtime hoặc benchmark đã đo.'},
          {'t':'summary','items':m['summary']},
          {'t':'reflist','title':'Nguồn gốc và điều kiện áp dụng','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
          {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']}|{'id':id,'group':groups[m['num'][:2]],'studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    messages={
      'roadmap':'Ba nhánh toán nền tảng: [LA1](lesson:la-spaces) → [LA2](lesson:la-projection) → [LA3](lesson:la-spectrum); [PB1](lesson:pb-events) → [PB2](lesson:pb-moments) → [PB3](lesson:pb-density); [CA1](lesson:ca-limits) → [CA2](lesson:ca-curvature) → [CA3](lesson:ca-expectations).',
      'resources':'Bản đồ toán nền tảng mới ở [LA1–LA3](lesson:la-spaces), [PB1–PB3](lesson:pb-events) và [CA1–CA3](lesson:ca-limits): mỗi bài có assumptions, ví dụ tính tay, lab, quiz và artifact. Nếu chưa biết đạo hàm/tích phân, đọc CA1 trước B7; LA1/PB1 có thể học song song, PB3 dùng thêm CA1 và Jacobian của B7.',
      'b-linalg':'Đọc [LA1](lesson:la-spaces) cho spaces/rank/systems, [LA2](lesson:la-projection) cho projection/QR/pseudoinverse/ridge, [LA3](lesson:la-spectrum) cho SVD/PCA/conditioning.',
      'g1-prob':'Đọc [PB1](lesson:pb-events) cho joint/conditioning/selection, [PB2](lesson:pb-moments) cho moments/estimators/LLN–CLT, [PB3](lesson:pb-density) cho densities/change-of-variables và units.',
      'b-calculus':'[CA1](lesson:ca-limits) xây limits/FTC; [CA2](lesson:ca-curvature) làm chặt Taylor/convexity/constraints; [CA3](lesson:ca-expectations) tính đủ direct/distribution/boundary terms.',
      'g1-grad':'[CA3](lesson:ca-expectations) có direct+distribution Bernoulli, moving Uniform support và discrete-threshold counterexample; [PB2](lesson:pb-moments) tách estimator mean/variance.',
      'g1-optim':'[LA3](lesson:la-spectrum) tách conditioning/stability; [CA2](lesson:ca-curvature) suy step bound cho SPD quadratic, coordinate scaling và constrained directions.',
      'g1-info':'[PB3](lesson:pb-density) phân biệt differential entropy theo units với KL invariance; [PB1](lesson:pb-events) tách likelihood khỏi posterior normalization.',
      'math-dist':'[PB1](lesson:pb-events)/[PB3](lesson:pb-density) làm rõ PMF/PDF/CDF, support, conditional densities và singular Gaussian; [PB2](lesson:pb-moments) có total variance.',
      'math-ineq':'[PB2](lesson:pb-moments) tách LLN/CLT/SE và estimator bias/variance; [CA2](lesson:ca-curvature) ghi convexity assumptions trước khi dùng Jensen hoặc local curvature.',
      'cl-kmeans':'[LA2](lesson:la-projection)/[LA3](lesson:la-spectrum) nối projection và centered PCA, feature metrics và reconstruction objective; PCA directions khác cluster assignments.',
      'sft-adapters':'[LA1](lesson:la-spaces)/[LA3](lesson:la-spectrum) phân biệt rank/directions/magnitude; [CA2](lesson:ca-curvature) giải vì sao reparameterization thay optimization path.',
      'em-objectives':'[LA1](lesson:la-spaces) giải basis/coordinates; [LA3](lesson:la-spectrum) tách variance-reconstruction khỏi task quality; [PB1](lesson:pb-events) có zero-covariance dependence counterexample.',
    }
    ids=list(METADATA)
    return {'new_lessons':new_lessons(),
            'insertions':[{'after':'b-linalg','ids':ids[:3]},{'after':'g1-prob','ids':ids[3:6]},{'after':'b-calculus','ids':ids[6:]}],
            'expansions':{id:[{'t':'p','x':inline(message)}] for id,message in messages.items()},
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}

def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Math foundations lessons already registered')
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
            raise ValueError('Stale Math foundations correction: '+change['lesson_id'])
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


def math_foundations_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst MATH_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=MATH_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Math foundations lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Math foundations insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Math foundations correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Math foundations correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Math foundations expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Math foundations foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
