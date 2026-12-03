"""Optimization/backprop/normalization authoring; lab files are read only as text."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/optimization_backprop_norm_v5'
LAB_DIR = REPO_ROOT / 'labs/optimization_backprop_norm_v5'
MARKER = '/* Optimization Backpropagation Normalization foundations · v5 · 2026-12-03 */'
SOURCES = {
 'sgd':('PyTorch 2.15 SGD · buffer, dampening, Nesterov and LR conventions','https://docs.pytorch.org/docs/2.15/generated/torch.optim.SGD.html'),
 'descent':('Boyd & Vandenberghe · §9.2 descent and Armijo backtracking','https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf'),
 'lbfgs':('PyTorch 2.15 L-BFGS · closure/history/line-search API contract','https://docs.pytorch.org/docs/2.15/generated/torch.optim.LBFGS.html'),
 'adam':('Kingma & Ba · Adam Algorithm 1 and moment initialization corrections','https://arxiv.org/pdf/1412.6980v9'),
 'adamw':('Loshchilov & Hutter · §2, coupled and decoupled decay','https://arxiv.org/html/1711.05101v3'),
 'adamw-api':('PyTorch 2.15 AdamW · selected update specification','https://docs.pytorch.org/docs/2.15/generated/torch.optim.AdamW.html'),
 'zero':('PyTorch 2.15 zero_grad · None/zero and optimizer skip behavior','https://docs.pytorch.org/docs/2.15/generated/torch.optim.Optimizer.zero_grad.html'),
 'amp':('PyTorch 2.15 AMP examples · unscale/clip/accumulate/skip order','https://docs.pytorch.org/docs/2.15/notes/amp_examples.html'),
 'ddp':('PyTorch 2.15 DDP · reducer averaging and synchronization scope','https://docs.pytorch.org/docs/2.15/notes/ddp.html'),
 'autograd':('PyTorch 2.15 autograd mechanics · graph, leaf/modes, saved tensors and invalid operations','https://docs.pytorch.org/docs/2.15/notes/autograd.html'),
 'grad':('PyTorch 2.15 autograd.grad · VJP seeds, gradient storage, retain/create graph','https://docs.pytorch.org/docs/2.15/generated/torch.autograd.grad.html'),
 'checkpoint':('PyTorch 2.15 checkpoint · recomputation, mutable/RNG state and variants','https://docs.pytorch.org/docs/2.15/checkpoint.html'),
 'bn-paper':('Ioffe & Szegedy · §3, current-batch transform and gradients','https://proceedings.mlr.press/v37/ioffe15.pdf'),
 'bn':('PyTorch 2.15 BatchNorm1d · estimators, buffers and train/eval policy','https://docs.pytorch.org/docs/2.15/generated/torch.nn.BatchNorm1d.html'),
 'ln-paper':('Ba et al. · Layer Normalization, axes and invariance/geometry','https://arxiv.org/html/1607.06450v1'),
 'ln':('PyTorch 2.15 LayerNorm · normalized_shape and affine/statistics contract','https://docs.pytorch.org/docs/2.15/generated/torch.nn.LayerNorm.html'),
 'group':('PyTorch 2.15 GroupNorm · per-sample group statistics','https://docs.pytorch.org/docs/2.15/generated/torch.nn.GroupNorm.html'),
 'rms':('Zhang & Sennrich · RMSNorm §4, shift/scale and gradients','https://arxiv.org/html/1910.07467v1'),
 'he':('He et al. · §2.2, preactivation variance versus ReLU second moments','https://arxiv.org/html/1502.01852v1'),
 'glorot':('Glorot & Bengio · §4.2, approximate forward/backward balancing','https://proceedings.mlr.press/v9/glorot10a/glorot10a.pdf'),
 'init':('PyTorch 2.15 nn.init · fan/layout/gain and initializer conventions','https://docs.pytorch.org/docs/2.15/nn.init.html'),
}


def spec(num, short, title, lede, learn, pre, next_step, lab, refs, summary, questions, studio):
    return dict(num=num, short=short, title=title, lede=lede, learn=learn, pre=pre,
                next=next_step, lab=lab, refs=refs, summary=summary,
                quiz=[quiz(*q) for q in questions], studio=studio)


METADATA = {
 'opt-dynamics':spec('OP1','Momentum · Curvature · State',
  'Động lực học Tối ưu: Momentum, Nesterov, Preconditioning & Newton',
  'Theo gradient, optimizer memory và displacement qua nhiều bước thay vì gộp chúng thành một hướng.',
  ['Suy heavy-ball/EMA conventions và tính hai steps.', 'Đọc characteristic roots với đúng quadratic assumptions.',
   'Phân biệt look-ahead/Nesterov implementation conventions.', 'Tách local descent direction, Newton curvature và stochastic budget.'],
  'F4, B7, LA3/CA2; PB2 sampling/moments.', 'OP2 adaptive state/decay; OP3 effective step; SF4 optimizer parameterization.',
  'momentum_dynamics.py',['sgd','descent','lbfgs','adam'],
  ['Momentum buffer/state initialization và LR convention thuộc update definition.', 'Quadratic stability/rate statements không tự áp mọi nonconvex run.',
   'PD preconditioning cho local descent; indefinite Newton inverse không là minimum guarantee.'],
  [
   ('L=theta²/2,theta0=1,v0=0,beta.9,eta.1,heavy-ball v=beta v+g. theta2?', ['.72','.81','.729','0'],0,'v1=1,theta1=.9;v2=1.8,theta2=.72.'),
   ('Dạng EMA beta m+(1−beta)g và dạng tổng beta v+g có luôn cùng trajectory với cùng LR không?', ['Có','Không; cần map scales/state và LR convention','Chỉ cần cùng tên momentum','Luôn khác objective'],1,'Constant-gradient gain của hai buffers khác nhau; varying LR còn ảnh hưởng history.'),
   ('Newton trên−x²/2 tại x1 đưa x về0. Điều gì xảy ra?', ['Loss giảm từ−.5 xuống−1','Gradient sai','Loss tăng từ−.5 lên0,đi tới maximum','Không có inverse Hessian'],2,'H=−1 khả nghịch nhưng không PD, nên inverse không bảo đảm descent.'),
   ('Với P SPD,g khác0,delta=−eta P g,eta>0: kết luận nào đúng?', ['Luôn global optimum','Luôn giảm với mọi finite eta','Mọi noise đều có lợi','gᵀdelta<0; finite-step decrease còn cần conditions'],3,'Negative directional term là local statement.')],
  ['Giải thích gradient/state/displacement bằng hai bước và một momentum convention.',
   'Suy recurrence quadratic, tính heavy-ball/look-ahead và indefinite Newton counterexample.',
   'Nộp objective/sampling/update equations/initial state/LR clock/curvature và budget.']),
 'opt-adaptive':spec('OP2','Adam State · Decay · Units',
  'Adaptive Optimizers từ State: Adam, Bias Correction, Epsilon, L2 & AdamW',
  'Đọc đúng moments và decay exposure trước khi diễn giải một update là scale-free hay không thiên lệch.',
  ['Tách raw second moment với variance/curvature.', 'Tính hai Adam steps và moment-bias scope.',
   'Phân tích epsilon, None/zero gradients và optimizer counters.', 'Suy coupled L2, decoupled decay và step-count dependence.'],
  'F4/OP1, PB2 moments và B7 gradients.', 'OP3 accumulation/AMP/schedule; BP3 storage/ownership; NM3 scale geometry.',
  'adaptive_state.py',['adam','adamw','adamw-api','zero'],
  ['Bias correction của buffers chưa làm ratio thành unbiased gradient.', 'v là uncentered second moment; epsilon và history matters.',
   'Vanilla SGD equivalence không tự mở rộng sang momentum/adaptive buffers; decay còn phụ thuộc steps.'],
  [
   ('Adam v buffer theo baseline estimate quantity nào?', ['Centered gradient variance','Uncentered second raw moment','Inverse Hessian','Parameter covariance'],1,'v cập nhật từ g²,không trừ squared mean.'),
   ('g1=1,g2=0,beta1=beta2.5,epsilon0,toy vhat>0. Direction ở step2?', ['0','1','1/sqrt3','3'],2,'mhat=vhat=1/3 nên ratio1/sqrt3; gradient hiện tại0 vẫn có history.'),
   ('L2 và multiplicative decay tương đương bằng algebra đơn giản ở setting nào?', ['Mọi Adam','Mọi momentum SGD','Mọi adaptive preconditioner','Vanilla SGD cùng LR/coefficients,không momentum/adaptation'],3,'Coupled penalty vào buffers làm trajectories khác nói chung.'),
   ('Hai zero-data-gradient/moment AdamW steps eta.1,lambda.1,parameter tham gia step: shrink factor?', ['.9801','.99','1','0'],0,'Tích(1−eta lambda) qua hai steps,không chỉ số examples.')],
  ['Giải thích moment correction khác gradient unbiasedness và zero khác None.',
   'Tính Adam g1/g0,epsilon scaling,coupled/decoupled toy và decay product.',
   'Nộp objective reduction/betas/epsilon/decay units/state/step counters/groups/checkpoint.']),
 'opt-training-step':spec('OP3','Accumulation · Clip · AMP · DDP',
  'Một Training Step có Nghĩa: Denominators, Clipping, AMP, DDP & Schedule',
  'Ghép các thành phần theo đúng objective, units và clock để hiểu optimizer thực sự nhận gì.',
  ['Tính unequal-microbatch global mean và scope accumulation.', 'Phân biệt aggregate-then-clip với clip-then-aggregate.',
   'Theo loss scaling/unscale/nonfinite policies và DDP averaging.', 'Chọn schedule clock/checkpoint state theo declared budget.'],
  'OP1/OP2, P2/S3, SF3; PB2 weighted means.', 'BP3 graph/state; NM1 batch-dependent forward; PG5 reductions.',
  'effective_step.py',['amp','ddp','zero','adamw-api'],
  ['Denominator và reduction order định nghĩa effective objective.', 'Unscale trước raw-unit clipping; accumulated scale cần nhất quán.',
   'Distributed average, successful steps và consumed tokens là các clocks/reductions khác.'],
  [
   ('Micro counts1,3 và mean gradients2,6: global-count mean?', ['4','6','5','8'],2,'(1*2+3*6)/4=5;mean hai local means4 khác weights.'),
   ('Mean[(3,0),(0,4)] rồi clip norm1 cho gì?', ['(.5,.5)','(1,1)','(3,4)','(.6,.8)'],3,'Mean(1.5,2) có norm2.5; clipping trước từng micro là algorithm khác.'),
   ('Scale8,raw threshold1: clip scaled grad rồi unscale tương đương raw threshold?', ['1/8','1','8','64'],0,'Vì clipping threshold đang ở scaled units.'),
   ('DDP average trên R ranks,target sum local numerators/global count N: local loss scaling nào phù hợp?', ['S_r/N luôn','R*S_r/N khi reducer thật sự average','Mean từng rank luôn đủ','Tăng LR theoR sửa denominator'],1,'Average của R*S_r/N gradients là gradient của global numerator/N.')],
  ['Giải thích numerator/denominator và thứ tự unscale/aggregate/clip/step bằng supplied gradients.',
   'Tính unequal counts,clipping counterexample,scale8 và DDP rank weights.',
   'Nộp objective/masks/aggregation/order/skip policy/schedule clock cùng resume state.']),
 'bp-graph':spec('BP1','Graphs · Shared Paths · VJP',
  'Backprop từ Computational Graph: Adjoint, Fan-Out, VJP Seeds & Chi phí',
  'Cộng đủ mọi đường và nêu upstream scalar trước khi gọi một vector là gradient.',
  ['Theo reverse topological order và shared-edge accumulation.', 'Tính graph x²→hai branches và stop-gradient variant.',
   'Phân biệt VJP/JVP/full Jacobian và mode selection.', 'Nêu saved-value/recompute và FLOP-heuristic limits.'],
  'B7/CA1, F5; LA1 matrix shapes.', 'BP2 tensor rules; BP3 engine storage; TF2 attention VJP.',
  'shared_graph.py',['autograd','grad'],
  ['Fan-out backward cộng contributions; overwrite làm mất derivative paths.', 'Một reverse seed cho một VJP,chưa là full vector-output Jacobian.',
   'Backprop tính derivative; optimizer/objective/cost claims cần scope riêng.'],
  [
   ('u=x²,L=u²+3u,x2. Derivative x?', ['44','32','12','28'],0,'ubar=2u+3=11;nhân2x=4 cho44.'),
   ('Stop-gradient chỉ ở nhánh3u,giữ forward như trên: derivative?', ['44','32','28','0'],1,'Nhánh u² còn derivative32;scalar value vẫn28.'),
   ('J=[[3,2],[4,1]],u=(2,−1): VJP?', ['(1,3)','(7,3)','(2,3)','Toàn J'],2,'Jᵀu=(6−4,4−1).'),
   ('Một reverse pass với vector output và cotangent u trả gì?', ['Luôn full Jacobian','Mọi output gradients độc lập','Optimizer update','Jᵀu cho upstream đã chọn'],3,'Chọn u là chọn scalar combination trong first-order derivation.')],
  ['Giải thích graph/value/adjoint/optimizer bằng một shared node và hai output seeds.',
   'Tính graph44,stopped32,VJP và scalar adjoint identity.',
   'Nộp forward dependencies/values/upstream/reverse order/saved values và fixed factors.']),
 'bp-tensor':spec('BP2','Tensor Backward · Broadcast · Reduce',
  'Tensor Backward từ Shape: Matmul, Broadcasting, Reductions & Shared Parameters',
  'Suy local VJP bằng differentials rồi giữ đúng axes và loss denominator.',
  ['Suy affine layer dX/dW/db theo row-batch convention.', 'Đảo broadcasting/reductions bằng đúng sum axes.',
   'Theo softmax cross-coordinate và structured parameter sharing.', 'Đọc gradient values theo scalar objective,không chỉ shapes.'],
  'BP1/B7, LA1 trace và matrix multiplication.', 'BP3 autograd storage; TF2/EM1 contractions/gather; OP3 effective denominator.',
  'tensor_vjp.py',['autograd','grad'],
  ['Affine gradients GW,GᵀX,sum G theo đúng shapes.', 'Broadcast reuse tạo sums;mean thêm denominator và masks đúng.',
   'Shape hợp lệ chưa chứng minh scalar objective hoặc parameterization đúng.'],
  [
   ('X=[[1,2],[3,4]],W=[2,−1],residual G=[−1,1]. dW,db của half squared-error sum?', ['[4,6],2','[2,2],0','[0,0],0','[−2,1],1'],1,'GᵀX=[−1,−2]+[3,4]=[2,2];sumG0.'),
   ('a[2,1]+b[1,3],loss sum mọi output. Grad a và b?', ['Tất cả1','Cùng shape2x3','a mỗi row3,b mỗi column2','a mỗi row2,b mỗi column3'],2,'Backward sum theo axes được broadcast.'),
   ('p=(1/4,1/2,1/4),softmax upstream(1,0,0): VJP?', ['(1,0,0)','(1/4,0,0)','(1/4,−1/2,1/4)','(3/16,−1/8,−1/16)'],3,'p*(u−dot(p,u));cross-coordinate terms cần giữ.'),
   ('A=[[a,b],[b,c]],L=A12+A21. Derivative theo shared b?', ['2','1','0','Không xác định'],0,'Hai edges cùng b cộng contributions1+1.')],
  ['Giải thích cùng affine forward nhưng sum prediction và squared error có gradients khác.',
   'Suy affine/broadcast/softmax VJPs và shared symmetric parameter.',
   'Nộp shapes/broadcast-reduction axes/upstream/scalar loss/sharing/dtypes/saved values.']),
 'bp-autograd':spec('BP3','Autograd State · Freeze · Recompute',
  'Autograd theo Đúng State: Leaf, Grad Storage, Freeze/Detach & Higher Order',
  'Tách derivative path khỏi nơi gradient được giữ và tensor mà optimizer đang cập nhật.',
  ['Phân biệt leaf/non-leaf,backward/grad và None/zero.', 'Theo freeze/no_grad/eval/detach/clone với input paths.',
   'Tách retain_grad/retain_graph/create_graph và HVP.', 'Đọc saved-tensor invalidation,masking và checkpoint replay.'],
  'P2,BP1/BP2; CA2 Hessian/CA3 fixed factors.', 'OP2/OP3 optimizer ownership; SF4 frozen base; NM1 mutable buffers.',
  'graph_state_contracts.py',['autograd','grad','zero','checkpoint'],
  ['Không lưu intermediate .grad không đồng nghĩa không có derivative path.', 'Freeze Parameter chưa là detach whole layer;eval chưa là no_grad.',
   'Retain/create và recompute có semantics/state requirements khác.'],
  [
   ('z=wx,L=z²,w2 frozen,x3 trainable: dL/dx?', ['0','12','24','None bắt buộc'],2,'2zw=24;w không accumulate grad vẫn tham gia input derivative.'),
   ('Non-leaf .grad None mặc định cho phép kết luận gì?', ['Không có path','Optimizer tự sửa','Loss không differentiable','Chưa đủ;gradient có thể được dùng trung gian mà không giữ field'],3,'Cần phân biệt storage với mathematical path.'),
   ('Muốn đạo hàm của derivative graph,option nào có vai trò chính?', ['create_graph','Chỉ retain_graph','Chỉ eval','Chỉ zero_grad'],0,'Retain forward buffers cho reuse khác xây derivative graph.'),
   ('Eval có tự tắt autograd không?', ['Có','Không;nó đổi module behavior,grad flags/modes riêng','Chỉ khi có BatchNorm','Luôn reset grad'],1,'Có thể eval với gradients hoặc train trong no_grad;state effects khác.')],
  ['Giải thích path/recording/storage/ownership bằng frozen-layer và non-leaf cases.',
   'Tính frozen-input derivative,cubic HVP và graph-cut records.',
   'Nộp leaf identity/flags/modes/retention/saved tensors/RNG-buffer replay và optimizer ownership.']),
 'nm-statistics':spec('NM1','Norm Axes · Buffers · Train/Eval',
  'Normalization từ Axes và State: BatchNorm, LayerNorm, Groups & Masks',
  'Chỉ ra observations nào ảnh hưởng output nào,statistics nào được tính và lưu.',
  ['Tách preprocessing/activation/probability normalization.', 'Theo BN/LN/group axes,affine Parameters và buffers.',
   'Tính biased forward/unbiased running variance và update convention.', 'Giải microbatch,causal/padding và train/eval differences.'],
  'F5/TF3,PB2 moments; tensor shapes ở BP2.', 'NM2 norm VJP; NM3 initialization/geometry; OP3 accumulation.',
  'normalization_statistics.py',['bn-paper','bn','ln','group'],
  ['Norm name chưa xác định reduction/affine axes,masks hoặc state policy.', 'BN train/eval và running estimators có explicit API semantics.',
   'Gradient accumulation không tự merge batch-dependent forward statistics.'],
  [
   ('BN values[1,3]: forward variance và unbiased variance?', ['1,1','2,1','1,2','2,2'],2,'Mean2,squared deviations1+1;denominators2 và1.'),
   ('Old running mean0,var1,BN alpha.1,values[1,3]: new buffers?', ['2,1','1,2','0,1','0.2,1.1'],3,'New=(1−alpha)old+alpha observed;running variance dùng2.'),
   ('LayerNorm trên[B,T,D] với normalized_shape=(T,D) có phải per-token-D norm không?', ['Không;statistics gộp thêm time axis','Có vì tênLayerNorm','Chỉ phụ thuộc B','Không có statistics'],0,'Shape/axes quyết định function và có thể tạo cross-time dependence.'),
   ('BN train trong no_grad có tự ngừng running-buffer update không?', ['Có','Không;module mode/buffer updates khác graph recording','Chỉ cần frozen gamma','Luôn eval'],1,'Freeze parameters và freeze running statistics là policies riêng.')],
  ['Giải thích observations/reduction/affine/state axes cho tensor sequence và CNN.',
   'Tính BN train/eval,buffer update và split-versus-global variance.',
   'Nộp layout/axes/estimators/epsilon/modes/masks/running policy/checkpoint buffers.']),
 'nm-backward':spec('NM2','Norm VJP · Epsilon · Invariance',
  'Backward của Normalization: LayerNorm, RMSNorm, BatchNorm & Affine Paths',
  'Giữ đường qua mean/denominator thay vì coi statistics hiện tại là constants.',
  ['Suy centered và RMS VJPs từ differentials.', 'Tính epsilon0/epsilon3 và constant/singleton fixtures.',
   'Theo affine gradients và reuse reductions.', 'Phân biệt BN current-stat train với fixed-stat eval và invariances.'],
  'NM1,BP1/BP2,B7/TF3 Jacobian.', 'NM3 scale geometry; TF3 norm/residual; OP2 decay effects.',
  'normalization_vjp.py',['bn-paper','bn','ln-paper','ln','rms'],
  ['LN có centering và denominator correction;RMS bỏ centering term.', 'Epsilon thay function/gradient,chưa chỉ là divide-by-zero fallback.',
   'Input-null directions,affine gradients và residual paths cần theo riêng.'],
  [
   ('LN x=(1,3),epsilon0,gamma1,upstream(1,0): input VJP?', ['(0,0)','(1,0)','(−1,1)','(1/2,−1/2)'],0,'Hai-feature centered positive-scale-invariant core locally không đổi trong region này.'),
   ('Cùng fixture LN,epsilon3: input VJP?', ['(0,0)','(3/16,−3/16)','(1/2,0)','(1,−1)'],1,'r2,z=(−.5,.5),qzmean−.25 cho ±.1875.'),
   ('RMS core với epsilon0 có common-shift invariance như LN không?', ['Có luôn','Có nếu gradNone','Không nói chung;radial invariance khác common shift','Không có denominator derivative'],2,'RMS không trừ mean;Jx0 chưa là J1=0.'),
   ('BN eval với fixed running stats có input backward nào trong một channel?', ['Luôn0','Cùng cross-sample corrections như train','Không được backward','gamma*g/sqrt(running_var+epsilon)'],3,'Stats được giữ cố định trong function eval này.')],
  ['Giải thích vì sao detach mean/std cho backward khác dù forward khớp tại điểm hiện tại.',
   'Suy LN/RMS VJP,tính hai-feature epsilon fixtures và affine gradients.',
   'Nộp axes/count/estimator/epsilon/affine sharing/upstream và fixed-versus-current statistics.']),
 'nm-initialization':spec('NM3','Signal Moments · Init · Geometry',
  'Khởi tạo quanh Normalization: He/Xavier, Residuals, Signal Moments & Effective LR',
  'Đọc moment và scale assumptions trước khi kết luận normalization đã giải bài toán khởi tạo.',
  ['Suy preactivation second-moment relation và ReLU mean/variance distinction.', 'Tính fans/gains/std/uniform bounds đúng layout.',
   'Nối product Jacobians,residual/dropout và limitations của mean-field.', 'Dựng exact-scale-invariant objective có optimizer direction change khác theo norm.'],
  'F5,NM1/NM2,PB2 moments,CA2 parameterization.', 'SF4 adapter init/checkpoint; OP2 decay; TF3 norm placement.',
  'initialization_geometry.py',['he','glorot','init','ln-paper','rms'],
  ['He forward scaling liên quan ReLU second moment,dưới symmetry/independence assumptions.', 'Giữ average moment chưa giữ toàn Jacobian spectrum hoặc task quality.',
   'Forward scale invariance chưa là optimizer-trajectory invariance;reset pretrained state đổi function.'],
  [
   ('z=±1 đều nhau,ReLU(z): mean,second moment,variance?', ['0,1,1','1/2,1/2,1/4','1/2,1/4,1/2','0,1/2,1/2'],1,'Values0,1;variance=E[x²]−E[x]².'),
   ('Xavier variance với fan_in4,fan_out8 bằng?', ['1/4','1/2','1/6','6'],2,'2/(4+8)=1/6;std là căn của variance.'),
   ('L=w2/||w||,w=(1,0) và(2,0),eta.1: ratios sau GD step?', ['Cùng−.1','−.1,−.05','0,0','−.1,−.025'],3,'Gradients(0,1),(0,.5),relative direction changes khác bốn lần.'),
   ('Có normalization có đủ bỏ qua initialization không?', ['Không;moments,epsilon,paths,depth và optimizer scale vẫn cần scope','Có vì output norm cố định','Có nếu batch lớn','Có nếu dùng AdamW'],0,'Norm không chứng nhận Jacobian spectrum/convergence/retention.')],
  ['Giải thích second moment khác variance và forward invariance khác update invariance.',
   'Suy ReLU/gain/fans,tính dropout moment và normalized-direction step examples.',
   'Nộp distribution/std/fans/layout/nonlinearity/residual-norm placement/epsilon/state và optimizer scale.']),
}


def new_lessons():
    sections={}
    for filename in ['optimization.md','backpropagation.md','normalization.md']:
        part=read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate optimization/backprop/norm prose ID')
        sections.update(part)
    if set(sections)!=set(METADATA):
        raise ValueError('Optimization/backprop/norm prose/metadata mismatch')
    groups={'OP':'Optimization · Dynamics và Training Step','BP':'Backpropagation · Graph và Tensor Rules','NM':'Normalization · Statistics và Gradient'}
    output=[]
    for id,m in METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[id])]
        blocks.extend([
          {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
           'prompt':'<p>Tính tay và dự đoán trước khi mở reference. Đổi một convention/assumption và giải thích kết luận nào còn giữ.</p>',
           'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
           'explain':'Finite analytic fixtures, không là PyTorch/AMP/DDP/kernel execution đã xác minh.'},
          {'t':'summary','items':m['summary']},
          {'t':'reflist','title':'Primary sources và versioned API scope','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
          {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']}|{'id':id,'group':groups[m['num'][:2]],'studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    messages={
      'roadmap':'Nhánh Optimization: [OP1](lesson:opt-dynamics) → [OP2](lesson:opt-adaptive) → [OP3](lesson:opt-training-step). Backprop: [BP1](lesson:bp-graph) → [BP2](lesson:bp-tensor) → [BP3](lesson:bp-autograd). Norm: [NM1](lesson:nm-statistics) → [NM2](lesson:nm-backward) → [NM3](lesson:nm-initialization).',
      'resources':'Sau F4/F5, chín bài [OP1–OP3](lesson:opt-dynamics), [BP1–BP3](lesson:bp-graph), [NM1–NM3](lesson:nm-statistics) nối equations với state/axes/order bằng ví dụ tính tay, labs và versioned sources.',
      'g1-optim':'[OP1](lesson:opt-dynamics) suy momentum/preconditioning dynamics; [OP2](lesson:opt-adaptive) theo adaptive state/decay; [OP3](lesson:opt-training-step) giữ denominator/order/clock đúng.',
      'g1-backprop':'[BP1](lesson:bp-graph) giải shared graph/VJP seeds; [BP2](lesson:bp-tensor) suy tensor contractions/broadcast; [BP3](lesson:bp-autograd) tách engine storage/modes. [NM1](lesson:nm-statistics) → [NM2](lesson:nm-backward) → [NM3](lesson:nm-initialization) đào sâu norm và initialization.',
      'pt-train':'[BP3](lesson:bp-autograd) phân biệt leaf/storage/freeze/retain-create graph; [OP3](lesson:opt-training-step) nêu effective-step denominator, AMP/DDP averaging và schedule clock; [NM1](lesson:nm-statistics) nêu mutable buffers.',
      'sys-precision':'[OP3](lesson:opt-training-step) có scale8 và clipping-order counterexample; [BP3](lesson:bp-autograd) giải invalid operations/masking trước khi quy mọi NaN cho dtype.',
      'tf-attention-backward':'[BP1](lesson:bp-graph)/[BP2](lesson:bp-tensor) cho shared cotangents,matmul/broadcast rules và softmax coupling; [NM2](lesson:nm-backward) suy norm VJP cạnh attention paths.',
      'tf-block-geometry':'[NM1](lesson:nm-statistics) ghi axes/state; [NM2](lesson:nm-backward) cho centered/RMS VJPs với epsilon; [NM3](lesson:nm-initialization) nối init/residual và effective angular LR.',
      'sft-packing':'[OP3](lesson:opt-training-step) nối numerator/valid counts với clip/unscale/DDP/schedule; [NM1](lesson:nm-statistics) cho split-batch BN counterexample dù accumulation denominator đúng.',
      'sft-adapters':'[BP3](lesson:bp-autograd) giữ input path qua frozen Parameters; [OP2](lesson:opt-adaptive) theo None/zero/decay state; [NM3](lesson:nm-initialization) phân biệt adapter/head/base reinitialization.',
      'em-lookup':'[BP2](lesson:bp-tensor) tổng quát scatter-add thành tensor adjoints/shared parameterization; [OP2](lesson:opt-adaptive)/[BP3](lesson:bp-autograd) tách zero gradient,missing storage và optimizer skip.',
      'ca-curvature':'[OP1](lesson:opt-dynamics) mở rộng fixed quadratic tới momentum state/preconditioning; [NM3](lesson:nm-initialization) có scale-invariant objective nhưng fixed-LR trajectories khác.',
    }
    ids=list(METADATA)
    return {'new_lessons':new_lessons(),
            'insertions':[{'after':'g1-optim','ids':ids[:3]},{'after':'g1-backprop','ids':ids[3:]}],
            'expansions':{id:[{'t':'p','x':inline(message)}] for id,message in messages.items()},
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}

def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Optimization/backprop/norm lessons already registered')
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
            raise ValueError('Stale Optimization/backprop/norm correction: '+change['lesson_id'])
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


def optimization_backprop_norm_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst OPT_BACKPROP_NORM_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=OPT_BACKPROP_NORM_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Optimization/backprop/norm lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Optimization/backprop/norm insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Optimization/backprop/norm correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Optimization/backprop/norm correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Optimization/backprop/norm expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Optimization/backprop/norm foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
