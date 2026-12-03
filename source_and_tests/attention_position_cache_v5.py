"""Attention/position/cache authoring transform; lab sources are read as text only."""
from copy import deepcopy
import json
from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/attention_position_cache_v5'
LAB_DIR = REPO_ROOT / 'labs/attention_position_cache_v5'
MARKER = '/* Attention Position KV Cache foundations · v5 · 2026-12-03 */'
SOURCES = {
 'transformer':('Vaswani et al. · §3.2/3.5, scaled attention, heads and sinusoidal positions','https://arxiv.org/html/1706.03762v7'),
 'gqa':('Ainslie et al. · GQA, shared K/V groups and empirical quality scope','https://arxiv.org/pdf/2305.13245'),
 'flash':('Dao et al. · FlashAttention §3.1, block normalization and recomputation','https://arxiv.org/pdf/2205.14135'),
 'flash2':('Dao · FlashAttention2, non-matmul FLOPs and work partitioning','https://arxiv.org/pdf/2307.08691'),
 'rope':('Su et al. · RoFormer §3.2, 2D rotation and general form','https://arxiv.org/html/2104.09864v5'),
 'alibi':('Press et al. · relative-bias discussion and ALiBi §3','https://arxiv.org/pdf/2108.12409'),
 'pi':('Chen et al. · Position Interpolation, coordinate scaling and fine-tuning scope','https://arxiv.org/pdf/2306.15595'),
 'pages':('Kwon et al. · PagedAttention §4, block tables, sharing and copy-on-write','https://arxiv.org/pdf/2309.06180'),
 'sdpa':('PyTorch2.15 SDPA · shapes, boolean/dropout and rectangular causal contract','https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.scaled_dot_product_attention.html'),
 'mha':('PyTorch2.15 MultiheadAttention · boolean mask polarity','https://docs.pytorch.org/docs/2.15/generated/torch.nn.MultiheadAttention.html'),
 'cache':('Hugging Face · cache explanation, per-layer K/V reuse and attention lengths','https://huggingface.co/docs/transformers/cache_explanation'),
 'strategies':('Hugging Face · cache strategies, windows, offload, quantization and rollback limits','https://huggingface.co/docs/transformers/kv_cache'),
}


def spec(num, short, title, lede, learn, pre, next_step, lab, refs, summary, questions, studio):
    return dict(num=num, short=short, title=title, lede=lede, learn=learn, pre=pre,
                next=next_step, lab=lab, refs=refs, summary=summary,
                quiz=[quiz(*q) for q in questions], studio=studio)


METADATA = {
 'at-operator':spec('AT1','Operator · Geometry · Masks',
 'Attention từ Một Hàng: Scores, Softmax, Geometry & Visibility',
 'Suy output từ query/key/value và giữ rõ phạm vi của mọi tính chất hình học.',
 ['Tính một hàng softmax và phân biệt key/value.', 'Suy scale/temperature và row-shift invariance.',
  'Giới hạn convex-hull statement theo projection/dropout.', 'Tách visibility, loss mask, empty rows và permutation symmetry.'],
 'F2/F6, LA1/PB1; TF2 cho backward.', 'AT2 tensor/head contracts; AT3 block normalization; PE1 positional families.',
 'attention_operator.py',['transformer','sdpa'],
 ['Scores so nội dung qua projections; weights chưa là truth probabilities hay causal explanations.',
  'Variance heuristic cần assumptions; convex hull chỉ đúng cho head output không dropout.',
  'Mask/normalization axes và empty-row policy thuộc operator.'],
 [
 ('Scores[0,ln3],values[0,2],không dropout: output?', ['1.5','1','2','3'],0,'Weights1/4,3/4 nên output1.5.'),
 ('Cộng cùng7 vào mọi finite score trong một hàng thì sao?', ['Weights đổi','Weights giữ nguyên trong số thực','Output tăng7','Mask tự đổi'],1,'Tử/mẫu cùng nhân exp7.'),
 ('Output head nằm trong convex hull values ở setting nào?', ['Mọi block output','Sau mọi residual','Nonempty normalized nonnegative weights,không attention dropout,trước output projection','Mọi empty row'],2,'Projection/residual/dropout có thể làm kết luận không còn đúng.'),
 ('Hàng bị mask toàn bộ có distribution softmax chuẩn nào?', ['Luôn uniform','Luôn onehot','Luôn zero probability sum1','Không có;implementation cần policy rõ'],3,'Không có key hợp lệ để normalize;−inf−(−inf) còn là invalid expression.')],
 ['Giải thích một hàng attention bằng hai scores và hai values,không dùng ẩn dụ confidence.',
  'Tính output1.5,row shift,temperature và phạm vi convex hull;phân biệt mask/loss mask.',
  'Nộp Q/K/V sources,score/bias/axes/allowed set/dropout/empty-row/projection contract.']),
 'at-heads':spec('AT2','MHA · GQA · Tensor Contracts',
 'Attention qua Tensor Axes: MHA, MQA, GQA & Rectangular Masks',
 'Đếm đúng heads,weights và visibility trước khi chọn kernel hoặc cache layout.',
 ['Theo Q/K/V với Tq/Tk,Dk/Dv riêng.', 'Đếm weights theo widths và grouping assumptions.',
  'Suy cached-chunk mask từ logical positions.', 'Đọc SDPA/MHA mask polarity và dropout theo versioned docs.'],
 'AT1/F6; TF1 architectures và SF3 packing.', 'AT3 tiling; KV1 lifecycle; KV2 payload.',
 'heads_and_masks.py',['transformer','gqa','sdpa','mha'],
 ['Q head count khác KV head count trong grouped attention.', '4D² chỉ đúng với MHA chuẩn và declared widths.',
  'Rectangular causal alignment và boolean polarity không thể đoán từ tên API.'],
 [
 ('Hq4,Hkv1,Dh2,D8,bỏ bias: Q/K/V/O weights tổng?', ['256','160','64','128'],1,'2D²+2D Hkv Dh=128+32=160.'),
 ('Past3,new2: query đầu chunk được thấy keys nào?', ['Chỉ0','0..4','0..3','Chỉ3'],2,'Logical query position3;key4 vẫn là tương lai.'),
 ('SDPA2.15 bool True trong attn_mask nghĩa gì?', ['Padding bị loại','Không quan trọng','Luôn causal','Được tham gia attention'],3,'MHA boolean masks có polarity ngược theo tài liệu được dẫn.'),
 ('GQA có Hq4,Hkv1 làm gì?', ['Bốn query heads đọc một K/V head chung','Chỉ còn một query','Bỏ output projection','Bảo đảm giữ nguyên chất lượng'],0,'Sharing K/V chưa giảm query count hoặc bảo đảm quality parity.')],
 ['Giải thích Q-head/KV-head khác nhau bằng ví dụ4:1 và hai sequence lengths.',
  'Suy256/160 weights và cached mask2x5;đảo boolean theo API contract.',
  'Nộp axes/source/group mapping/projection widths/visibility/alignment/dropout/version/backend scope.']),
 'at-streaming':spec('AT3','Online Softmax · IO · Exactness',
 'Online Softmax & FlashAttention: Gộp Blocks với Đúng Mẫu Số',
 'Tự suy state max,mass,numerator để hiểu exact attention và giới hạn memory claims.',
 ['Chứng minh merge bằng rescale chung.', 'Tính fixture ra1.5 thay vì mean outputs1.',
  'Xử lý empty blocks và phạm vi real/float equality.', 'Tách arithmetic,HBM traffic,intermediate và KV storage.'],
 'AT1/AT2, PB1 logsumexp; BP3 recomputation.', 'KV2 memory; P3/S2 serving and kernels.',
 'online_softmax.py',['flash','flash2','sdpa'],
 ['Gộp normalization mass và numerator sau khi đưa về cùng max scale.', 'Exact operator chưa là bitwise equality hoặc speed guarantee.',
  'Dense arithmetic còn bậc hai;IO/workspace/KV memory là các quantities khác.'],
 [
 ('Blocks scores[0],[ln3],values[0],[2]: merge đúng cho output?', ['1','2','1.5','3'],2,'Masses1 và3 trên cùng scale nên weight second3/4.'),
 ('State hai blocks có max khác nhau: trước cộng l/u cần gì?', ['Cộng thẳng','Normalize từng output rồi mean','Chỉ đổi max','Rescale cả mass và numerator về max chung'],3,'Exponential units phải khớp.'),
 ('Exact FlashAttention có bảo đảm bitwise giống mọi dense backend?', ['Không;floating-point reduction order có thể khác','Có với mọi dtype','Có vì không dropout','Có vì cùng shape'],0,'Exact nói cùng mathematical operator dưới assumptions,không mọi rounding path.'),
 ('Dense full attention dùng tiling tự thành linear arithmetic?', ['Có','Không;số query-key pairs vẫn bậc hai','Chỉ cần GQA','Chỉ cần bỏ maps'],1,'Giảm materialization/IO chưa bỏ dense pair interactions.')],
 ['Giải thích vì sao mean hai block outputs sai dù blocks cùng size.',
  'Suy merge m/l/u,fixture1.5/logsumexp ln4 và empty-block identity.',
  'Nộp operator/mask/dropout/dtype/reduction/maps/forward-backward/memory-traffic/budget scope.']),
 'pe-families':spec('PE1','Absolute · Sinusoidal · Relative Bias',
 'Các Họ Positional Encoding: Absolute, Sinusoidal, Relative Bias & ALiBi',
 'Theo vị trí đi vào embeddings,scores hay vectors và tách indexing khỏi generalization.',
 ['Khai triển bốn hạng absolute-position score.', 'Suy sinusoidal offset identity với đúng scope.',
  'Phân biệt relative buckets,bias và visibility.', 'Tính ALiBi prior và giải thích content có thể thắng distance penalty.'],
 'F6/F7,AT1,LA1; TF1 architecture.', 'PE2 rotary coordinates; KV3 cache validity.',
 'positional_families.py',['transformer','alibi','rope'],
 ['Cộng vị trí vào input tạo cả content-position cross terms.', 'Relative bias chưa là mask;bucket clipping chưa là cắt context.',
  'Defined positions/allocation không chứng minh quality ngoài training lengths.'],
 [
 ('Scalar x_i2,p_i1,x_j3,p_j4,Wq=Wk1:score?', ['10','14','20','21'],3,'(2+1)(3+4)=21;cross terms8 và3 phải có.'),
 ('ALiBi scores content0,distances0/1/2,slope ln2:weights?', ['4/7,2/7,1/7','1/3,1/3,1/3','1,0,0','1/7,2/7,4/7'],0,'exp penalties tỉ lệ1,1/2,1/4.'),
 ('Hai distances chung bucket relative bias có bị coi là cùng token?', ['Có','Không;chỉ phần bias ấy trùng,content/masks còn khác','Chỉ khi dùng RoPE','Luôn bị mask'],1,'Bucketing giảm resolution của bias,không xóa content hoặc context.'),
 ('Công thức sinusoidal tính được tại vị trí xa chứng minh gì?', ['Retrieval đúng','Không cần train','Công thức được định nghĩa;quality cần evaluation riêng','Mọi scheme tương đương'],2,'Mathematical domain và learned behavior là hai điều khác.')],
 ['Giải thích ba nơi đưa vị trí vào bằng một score và một tensor source.',
  'Khai triển21,suy sinusoidal dot và tính ALiBi weights4/7,2/7,1/7.',
  'Nộp scheme/injection point/learned params/sign/buckets/train-eval lengths và quality evidence.']),
 'pe-rotary':spec('PE2','RoPE · Coordinates · Cache Contract',
 'RoPE từ Tọa Độ: Relative Identity, Pairing & Context Extension',
 'Giữ đúng vector cố định,frequencies và logical positions khi suy rotary attention.',
 ['Tính rotation và relative dot với sign convention rõ.', 'Đọc partial rotary dimensions và checkpoint pairing.',
  'Theo positions và K đã quay trong cache.', 'Phân biệt interpolation,frequency changes và long-context quality.'],
 'PE1,F7/TF3,LA1; AT2 logical offsets.', 'KV1 append; KV3 invalidation and reuse.',
 'rotary_coordinates.py',['rope','pi','cache'],
 ['Với q/k cố định,relative phase phụ thuộc n−m;content vẫn tham gia score.', 'Pairing/rotary dimension/frequencies thuộc checkpoint contract.',
  'Đổi positional rule có thể đổi cả deep hidden states;cache cần dependency analysis.'],
 [
 ('q(1,2),k(3,4),m1,n3,theta pi/2:rotated dot?', ['-11','11','-2','0'],0,'Rq=(-2,1),Rk=(4,-3),dot=-11.'),
 ('Relative identity giữ cố định yếu tố nào?', ['Chỉ tên model','Base q/k và frequency/convention;vị trí thay theo identity','Mọi hidden states khi sửa văn bản','Chỉ cache size'],1,'Không phải theorem rằng mọi shifted input cho cùng model output.'),
 ('Cached K đã quay đúng position:append token mới cần gì?', ['Quay lại mọi K','Reset position0','Quay K mới theo logical position đúng,giữ old K hợp lệ','Lấy physical page làm position'],2,'Old K không được quay thêm lần nữa.'),
 ('Đổi frequency recipe khi context dài:chỉ re-rotate old K có luôn đủ?', ['Có','Có nếu shape giống','Có nếu giữ value','Không;deep hidden states có thể đã phụ thuộc attention cũ'],3,'Cần theo dependencies và contract,không chỉ sửa một tensor.')],
 ['Giải thích relative identity với q,k cố định và phản ví dụ score không giảm đơn điệu.',
  'Tính -11,norm preservation,common offset và double-rotation mistake.',
  'Nộp pairing/Dr/base/scaling/logical IDs/cache format/frequency state/train-eval lengths.']),
 'kv-lifecycle':spec('KV1','Prefill · Decode · Chunk State',
 'KV Cache từ Causal Invariance: Prefill, Decode, Chunks & Logit Shift',
 'Chứng minh điều kiện reuse và theo riêng tokens đã sample với tokens đã forward.',
 ['Suy old-state invariance theo layer.', 'Theo processed length/logits qua prefill/sample/feed.',
  'Suy chunk masks và self/cross cache dependencies.', 'Scope chi phí incremental attention và inference state.'],
 'AT1/AT2,F7,S2; PE2 positions.', 'KV2 layout/ownership; KV3 invalidation/rollback.',
 'cache_lifecycle.py',['cache','transformer','sdpa'],
 ['Fixed causal computation cho phép reuse old K/V;bidirectional/mutable rules cần xét riêng.',
  'Sample token chưa tự tạo K/V;logits ở input i dự đoán i+1.',
  'Chunk local index khác logical position;cache không thay training graph hay model weights.'],
 [
 ('Prefill3 tokens rồi sample y0,chưa forward y0:processed cache length?', ['4','3','2','0'],1,'Cache chứa ba input tokens đã xử lý.'),
 ('Sau đó forward y0 ở position3:logit mới dự đoán position nào?', ['2','3','4','0'],2,'Forward append y0 tạo cache4 và next-token logit cho position4.'),
 ('Vì sao causal old K/V có thể không đổi khi append?', ['Do tensor được đặt tên cache','Do không dùng position','Vì mọi architecture như nhau','Old states chỉ phụ thuộc prefix không đổi với computation/config cố định'],3,'Đó là induction theo layers,không là property của mọi model.'),
 ('Old Q thường không cần lưu cho bước mới vì sao?', ['Query mới đọc old K/V;old queries không được tính lại trong incremental contract','Q không học','Q luôn bằng K','Softmax bỏ Q'],0,'Giải thích theo nhu cầu dữ liệu của query mới.')],
 ['Giải thích causal induction và tại sao inference cache thường không lưu old Q.',
  'Vẽ timeline prompt3/sample/feed/EOS và mask cho chunk2 sau prefix3.',
  'Nộp processed/retained/allocated lengths,input IDs/logical positions/logit targets/modes/source dependencies.']),
 'kv-layout':spec('KV2','Payload · Pages · Prefix Ownership',
 'Bộ Nhớ KV Cache: GQA, Paging, Prefix Sharing & Beam Reorder',
 'Tính payload có units rồi theo ownership và logical-to-physical mapping.',
 ['Tính bytes/GiB và phân biệt Hq/Hkv.', 'Tách payload/allocated capacity/overhead.',
  'Theo page tables và copy-on-write.', 'Suy beam parent mapping cho mọi layer và metadata.'],
 'KV1,AT2,PE2; TK2 token boundaries.', 'KV3 approximations and invalidation; S2 scheduling.',
 'cache_layout.py',['gqa','pages','cache'],
 ['2LBTHkvDh*b là full homogeneous uncompressed payload,không toàn serving memory.',
  'Paging vẫn có last-block slack và metadata overhead.', 'Shared immutable prefixes cần ownership;beam reorder áp mọi state liên quan.'],
 [
 ('L2,B1,Hkv1,T4,Dh2,b2:KV payload bytes?', ['32','128','64','256'],2,'2*2*1*1*4*2*2=64.'),
 ('Page size4,lengths5 và3:cấp bao nhiêu slots?', ['8','16','10','12'],3,'Hai blocks cho5,một block cho3,tổng12;slack4.'),
 ('Parents[2,0,2] có nghĩa gì?', ['New beams0/2 cùng bắt đầu từ old2,nhưng mutations phải tách','Chỉ đổi logits','Xóa mọi cache','Cache luôn giữ batch order cũ'],0,'Reorder mọi layer K/V và metadata theo parents.'),
 ('T128000,L32,Hkv32,Dh128,b2,B1:payload GiB?', ['64','62.5','128','15.625'],1,'67,108,864,000 bytes chia2^30=62.5;T131072 mới là64GiB.')],
 ['Giải thích payload/capacity/physical slot/logical position bằng pagesize4.',
  'Tính64bytes,12slots và62.5GiB;theo beam[2,0,2]/shared-prefix branching.',
  'Nộp architecture,length distribution,dtypes/units,layout/capacity/overheads,ownership và retained output contract.']),
 'kv-validity':spec('KV3','Reuse · Eviction · Rollback',
 'Tính Hợp Lệ của KV Cache: Invalidation, Windows, Quantization & Rollback',
 'Phân loại exact reuse có điều kiện với approximation và state mutations có thể phục hồi.',
 ['Theo prefix/config dependencies thay vì chỉ tensor shape.', 'Phân biệt architectural windows và eviction full attention.',
  'Suy normalization effect/bound của eviction và scope.', 'Đọc quantization/offload/speculative rollback theo state contract.'],
 'KV1/KV2,PE2; TK2 boundaries; S2 speculation.', 'P3/S2 implementation review; SF4/VR6 evaluation contracts.',
 'cache_validity.py',['cache','strategies','pages','pi'],
 ['Prefix equality phải theo token IDs và computation inputs/configs.', 'Eviction đổi cả denominator;fixed-row bound chưa là model-quality bound.',
  'Quantization/offload/rollback có semantics khác;crop không phục hồi state đã overwrite.'],
 [
 ('Scores[0,0,0],V[0,0,6],bỏ key đầu:output đổi từ2 thành?', ['3','2','0','6'],0,'Renormalize còn weights1/2,1/2;value bị bỏ0 vẫn từng có mass.'),
 ('Cắt old K/V của full-attention model có luôn giữ nguyên function?', ['Có','Không;đó là thay visibility/normalization nói chung','Chỉ cần giữ positions','Chỉ cần dùng paging'],1,'Architectural window khác approximation bằng eviction.'),
 ('Verify draft đã ghi đè old ring-buffer states,crop length có luôn rollback đủ?', ['Có','Có nếu accepted0','Không;cần phục hồi dữ liệu/metadata đã mất hoặc policy tránh overwrite','Chỉ đổi logits'],2,'Length không tái tạo old K/V đã overwritten.'),
 ('Điều nào đủ để reuse prefix giữa requests?', ['Cùng string length','Cùng tensor shape','Cùng model name','Cùng token prefix và computation contract/state dependencies phù hợp'],3,'Weights/adapters/positions/mask/source/rules có thể ảnh hưởng state.')],
 ['Giải thích reuse/layout/offload/quantization/eviction bằng dependency và semantics.',
  'Tính output2→3,derive2Malpha với fixed-row assumptions và vẽ accepted-prefix rollback.',
  'Nộp cache identity/valid prefix/window/logical positions/format/rollback ownership và quality-evaluation scope.']),
}


def new_lessons():
    sections={}
    for filename in ['attention.md','positions.md','cache.md']:
        part=read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections):
            raise ValueError('Duplicate attention/position/cache prose ID')
        sections.update(part)
    if set(sections)!=set(METADATA):
        raise ValueError('Attention/position/cache prose/metadata mismatch')
    groups={'AT':'Attention · Operator và Tensor Contracts','PE':'Positional Encoding · Geometry và Context','KV':'KV Cache · State và Memory'}
    output=[]
    for id,m in METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[id])]
        blocks.extend([
          {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
           'prompt':'<p>Tính tay và dự đoán trước khi mở reference. Thay một assumption và nêu kết luận nào còn đúng.</p>',
           'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
           'explain':'Finite analytic/ownership records;không là kernel/model/API execution đã xác minh.'},
          {'t':'summary','items':m['summary']},
          {'t':'reflist','title':'Primary sources và documentation scope','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
          {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']}|{'id':id,'group':groups[m['num'][:2]],'studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    messages={
      'roadmap':'Attention: [AT1](lesson:at-operator) → [AT2](lesson:at-heads) → [AT3](lesson:at-streaming). Vị trí: [PE1](lesson:pe-families) → [PE2](lesson:pe-rotary). Cache: [KV1](lesson:kv-lifecycle) → [KV2](lesson:kv-layout) → [KV3](lesson:kv-validity).',
      'resources':'Sau F6/F7/S2, tám bài [AT1–AT3](lesson:at-operator), [PE1–PE2](lesson:pe-families), [KV1–KV3](lesson:kv-lifecycle) nối operator,geometry và inference state bằng ví dụ tính tay và primary sources.',
      'g1-attn':'[AT1](lesson:at-operator) giải scale/softmax/visibility; [AT2](lesson:at-heads) suy GQA và cached-chunk masks; [AT3](lesson:at-streaming) gộp online softmax theo đúng normalization mass.',
      'g1-block':'[PE1](lesson:pe-families) so các họ vị trí; [PE2](lesson:pe-rotary) suy rotary coordinates/checkpoint contracts. [KV2](lesson:kv-layout) tính payload với units,heads và paging overhead rõ.',
      'sys-inference':'[KV1](lesson:kv-lifecycle) theo prefill/sample/feed; [KV2](lesson:kv-layout) nối payload/pages/sharing/beam state; [KV3](lesson:kv-validity) phân loại invalidation,windows và speculative rollback. [AT3](lesson:at-streaming) suy online softmax.',
      'tf-architectures':'[AT2](lesson:at-heads) nối tensor axes/self-cross/GQA với mask APIs; [KV1](lesson:kv-lifecycle) phân biệt decoder self-cache và encoder-source cross-cache.',
      'tf-attention-backward':'[AT1](lesson:at-operator) xác định forward/mask/dropout scope; [AT3](lesson:at-streaming) giải block normalization và backward recomputation mà không materialize toàn bộ maps.',
      'tf-block-geometry':'[PE1](lesson:pe-families) đặt RoPE cạnh absolute/sinusoidal/bias; [PE2](lesson:pe-rotary) có fixture−11,partial/pairing và context-extension/cache dependencies.',
      'pt-perf':'[AT3](lesson:at-streaming) tách exact operator,arithmetic và HBM traffic; [AT2](lesson:at-heads) nêu SDPA2.15 boolean/dropout/rectangular alignment contracts.',
      'n-llm':'[PE2](lesson:pe-rotary) giữ pairing/positions nhất quán; [KV1](lesson:kv-lifecycle) theo processed tokens; [KV3](lesson:kv-validity) xét cache invalidation khi đổi computation.',
      'sft-packing':'[AT2](lesson:at-heads) nối visibility với heads/axes và cached chunks; [KV1](lesson:kv-lifecycle) tách forward position khỏi next-token logit target.',
      'tk-bpe':'[KV3](lesson:kv-validity) dùng longest common token prefix cùng computation contract để xét reuse;common string prefix chưa đủ khi tokenizer merge qua biên.',
    }
    ids=list(METADATA)
    return {'new_lessons':new_lessons(),
            'insertions':[{'after':'g1-attn','ids':ids[:3]},{'after':'g1-block','ids':ids[3:5]},{'after':'sys-inference','ids':ids[5:]}],
            'expansions':{id:[{'t':'p','x':inline(message)}] for id,message in messages.items()},
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}

def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Attention/position/cache lessons already registered')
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
            raise ValueError('Stale Attention/position/cache correction: '+change['lesson_id'])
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


def attention_position_cache_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst ATTENTION_POSITION_CACHE_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=ATTENTION_POSITION_CACHE_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Attention/position/cache lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Attention/position/cache insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Attention/position/cache correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Attention/position/cache correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Attention/position/cache expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Attention/position/cache foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
