"""Transformer/SFT foundations; lab and GPU snippets are embedded as source only."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/sft_transformer_v5'
LAB_DIR = REPO_ROOT / 'labs/sft_transformer_v5'
MARKER = '/* Transformer and SFT foundations · v5 · 2026-12-03 */'
SOURCES = {
    'transformer': ('Vaswani et al. · §3.1–3.5, architectures, attention, FFN và embeddings', 'https://arxiv.org/html/1706.03762v7'),
    'bert': ('Devlin et al. · §3/3.1, encoder và masked LM', 'https://arxiv.org/html/1810.04805v2'),
    'norm': ('Xiong et al. · §3, Pre/Post-LN initialization và phạm vi phân tích', 'https://arxiv.org/html/2002.04745v1'),
    'rms': ('Zhang & Sennrich · §4, RMSNorm và invariances', 'https://arxiv.org/html/1910.07467v1'),
    'glu': ('Shazeer · §2, GLU variants và parameter budget', 'https://arxiv.org/html/2002.05202v1'),
    'rope': ('Su et al. · §3.2, rotary 2D/general form', 'https://arxiv.org/html/2104.09864v5'),
    'sdpa': ('PyTorch 2.15 · SDPA mask/dropout/backend contract', 'https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.scaled_dot_product_attention.html'),
    'ce': ('PyTorch 2.15 · logits, ignore_index và CE reduction', 'https://docs.pytorch.org/docs/2.15/generated/torch.nn.CrossEntropyLoss.html'),
    'chat': ('Transformers · chat templates và special-token contract', 'https://huggingface.co/docs/transformers/chat_templating'),
    'sft': ('TRL · SFT data, assistant-only/completion-only và packing docs', 'https://huggingface.co/docs/trl/sft_trainer'),
    'trl': ('TRL pinned SFTTrainer · labels, boundaries và loss denominator', 'https://github.com/huggingface/trl/blob/1e5490f9ba4ed754e1625aaad276f0d3ead3d349/trl/trainer/sft_trainer.py'),
    'instruct': ('Ouyang et al. · supervised demonstrations trong InstructGPT', 'https://arxiv.org/html/2203.02155v1'),
    'lima': ('Zhou et al. · LIMA hypothesis, curated data và evaluation scope', 'https://arxiv.org/html/2305.11206v1'),
    'lora': ('Hu et al. · §4.1–4.2, low-rank update/init/merge', 'https://arxiv.org/html/2106.09685v2'),
    'qlora': ('Dettmers et al. · §2–3, quantized storage/compute và adapters', 'https://arxiv.org/html/2305.14314v1'),
}

METADATA = {
    'tf-architectures': {
        'num':'TF1','short':'Architectures & Tensor Contracts',
        'title':'Transformer từ Tokens tới Outputs: Encoder, Decoder, Cross-Attention & Weight Tying',
        'lede':'Tách đường thông tin của architecture khỏi event được học, rồi theo tensor đến output head.',
        'learn':['Theo shapes IDs/embeddings/heads/logits và hai softmax axes.',
                 'Phân biệt encoder-only, causal decoder và encoder–decoder masks.',
                 'Giải thích cross-attention rectangular scores và conditional factorization.',
                 'Nêu hai gradient paths của tied embeddings và phân biệt target/attention masks.'],
        'pre':'F6/F7/F8; B1/B2 về ma trận và tokenizer.', 'next':'TF2 backward; TF3 block geometry; SF1 supervised likelihood.',
        'lab':'architecture_contracts.py','refs':['transformer','bert'],
        'summary':['Transformer không chỉ là causal next-token LM; head/mask/objective cần ghi riêng.',
                   'Cross-attention có query/key sources và lengths khác nhau.',
                   'Weight tying cộng input/output gradient paths vào cùng Parameter.'],
        'quiz':[
            quiz('B=2,H=2,target T=3,source S=4: cross-attention scores shape?', ['[2,2,3,4]','[2,2,3,3]','[2,3,4,2]','[3,4] luôn'],0,'Query axis là target, key axis là source; không bắt buộc ma trận vuông.'),
            quiz('Causal logit tại input position i được chấm next-token target nào?', ['Token i trong mọi API','Token i+1 theo explicit next-token convention','Mọi future tokens cùng lúc','Source token i'],1,'Query thấy input tới i, còn target ở i+1; shift thuộc dataset hoặc loss/API, làm đúng một lần.'),
            quiz('Có thể nhân mọi masked predictions BERT từ một forward thành cùng autoregressive joint likelihood không?',
                 ['Có, vì đều Transformer','Có, vì softmax','Không mặc định; conditioning/corruption và factorization khác','Chỉ cần đổi tên loss'],2,'Bidirectional corrupted-input prediction không tự là causal chain-rule likelihood ấy.'),
            quiz('Khi embedding/head tied, gradient shared tensor là gì?', ['Chỉ lookup path','Chỉ output path','Luôn 0 ở token prompt','Tổng đóng góp từ mọi paths dùng cùng Parameter'],3,'Prompt loss bị mask chưa ngắt context path; output projection còn chấm toàn vocabulary.')],
        'studio':['Giải thích ba architectures qua query/key/context/target của cùng bài dịch.',
                  'Vẽ shapes self/cross attention và hai đường gradient khi weight tying.',
                  'Nộp architecture/objective/position/mask/head contract cho một checkpoint.'],
    },
    'tf-attention-backward': {
        'num':'TF2','short':'Attention · Analytic Backward',
        'title':'Backward của Attention: Softmax VJP, Q/K/V Gradients, Masks & Numerics',
        'lede':'Suy đường gradient thay vì chỉ nhớ forward formula.',
        'learn':['Suy dV/dP từ phép trộn PV và softmax VJP từng hàng.',
                 'Suy dQ/dK, self-attention dX và shared KV contributions.',
                 'Tính uniform/single-key/equal-values fixtures.',
                 'Nêu all-masked/dropout/precision assumptions và giới hạn attention maps.'],
        'pre':'F6, B7/F5 và TF1.', 'next':'TF3 norm/residual/position graph; P3 fused kernels; N5 model từ đầu.',
        'lab':'attention_vjp.py','refs':['transformer','sdpa'],
        'summary':['Softmax VJP trừ weighted mean, không cần dựng full Jacobian.',
                   'Một nhánh Q/K zero gradient không có nghĩa V hoặc toàn model ngừng học.',
                   'Empty allowed set không có categorical distribution; mask/dropout semantics cần explicit.'],
        'quiz':[
            quiz('Một softmax row p và upstream a cho ds_j nào?', ['p_j a_j','p_j(a_j−Σ_k p_k a_k)','a_j−p_j','Luôn bằng 0'],1,'diag(p)−ppᵀ nhân a cho VJP; tổng ds bằng 0 theo common-offset direction.'),
            quiz('q=0,keys[−1,1],values[0,2],upstream=1,dk=1: dQ và dK?', ['0 và [0,0]','1 và [−1,1]','1 và [0,0]','−1 và [1,1]'],2,'P=1/2,dS=[−1/2,1/2]; dQ=1 còn dK tỷ lệ q=0.'),
            quiz('Mọi values của một row giống nhau. Nhánh nào vẫn có thể nhận gradient?', ['V, dù dS/Q/K của row có thể bằng 0','Không nhánh nào','Chỉ Q','Chỉ mask'],0,'Output không phụ thuộc phân bố weight trong simplex nhưng vẫn phụ thuộc values.'),
            quiz('Mask mọi key của một query rồi softmax toàn −∞ có ý nghĩa chuẩn hóa không?', ['Có, tự uniform','Có, vì −∞ là số nhỏ','Không cần policy','Không; cần tránh/xử lý row và kernel semantics rõ'],3,'Empty set không có categorical distribution; simple max subtraction còn sinh invalid arithmetic.')],
        'studio':['Giải thích vì sao attention weight lớn chưa là causal explanation.',
                  'Tự suy dV,dP,dS,dQ,dK và tính ba fixtures của bài.',
                  'Viết mask/dropout/precision/shape contract trước khi đổi kernel hoặc GQA sharing.'],
    },
    'tf-block-geometry': {
        'num':'TF3','short':'Norm · FFN · RoPE Geometry',
        'title':'Hình học Transformer Block: Residual Jacobian, Norm Invariance, SwiGLU & RoPE',
        'lede':'Phân biệt choices của block bằng công thức, invariances và coordinate systems.',
        'learn':['Suy Jacobian pre/post norm và giới hạn identity-path interpretation.',
                 'Tính LayerNorm/RMSNorm cores, axes và ε/affine assumptions.',
                 'Đếm FFN/SwiGLU Parameters theo shapes.',
                 'Suy relative rotary identity và giữ position/cache conventions đúng.'],
        'pre':'F5/F7; B7/TF2; F6 về cached chunks.', 'next':'N5 TinyGPT/source walkthrough; SF1/SF4 gradient và adapters.',
        'lab':'block_geometry.py','refs':['norm','rms','glu','rope'],
        'summary':['Identity residual path hỗ trợ phân tích optimization nhưng không bảo đảm gradient/quality.',
                   'RMSNorm không có shift invariance như centered LayerNorm; affine/ε tùy architecture.',
                   'RoPE relative identity cần cùng convention và base vectors; không là monotonic-distance/context guarantee.'],
        'quiz':[
            quiz('Pre-norm h+F(N(h)) có Jacobian nào với đúng evaluation points?', ['J_N(I+J_F)','I+J_FJ_N','J_F+J_N','Luôn I'],1,'Post-norm mới có J_N(I+J_F); cả hai còn phụ thuộc điểm và graph cụ thể.'),
            quiz('ε=0,h=[1,3],cộng 3 vào mọi features: norm core nào giữ nguyên?', ['Cả hai bắt buộc','Chỉ RMSNorm','LayerNorm; RMSNorm nói chung đổi','Không norm nào'],2,'LN trừ mean; RMS chia root mean square nhưng không trừ mean.'),
            quiz('SwiGLU không bias width M có bao nhiêu matrix Parameters nếu residual width D?', ['3DM','2DM','8DM','D+M'],0,'Hai up/gate projections [D,M] và down [M,D].'),
            quiz('q=k=[1,0],θ=π/2,offset 0,1,2,4: rotary dots?', ['1,1,1,1','1,0,0,0','Luôn giảm theo offset','1,0,−1,1'],3,'Rotation periodic; relative-position identity chưa bảo đảm score giảm đơn điệu.')],
        'studio':['Giải thích mỗi thành phần attention/FFN/norm/position tác động tensor nào.',
                  'Suy residual Jacobians, norm invariances, FFN counts và relative rotary dot.',
                  'Nộp block/cache contract với norm axes/ε/affine, activation và rotary pairing/positions.'],
    },
    'sft-objective': {
        'num':'SF1','short':'Conditional MLE & Gradient',
        'title':'SFT từ Likelihood tới Gradient: Teacher Forcing, Masked CE & Prompt Context',
        'lede':'Hiểu chính xác supervised event và vì sao mask target không phải detach context.',
        'learn':['Suy conditional sequence NLL và nêu termination convention.',
                 'Phân biệt teacher forcing likelihood với on-policy collection.',
                 'Tính CE gradient và gradient path qua prompt đã bỏ direct loss.',
                 'Map raw supervision bits qua một lần shift đúng.'],
        'pre':'B4/F8, B7/TF1; F2 likelihood.', 'next':'SF2 data/templates; SF3 reduction/packing; SF4 adapter graph.',
        'lab':'conditional_mle.py','refs':['instruct','ce','trl'],
        'summary':['Teacher forcing là đúng likelihood trên observed prefixes, không cần discrete-sampling gradient.',
                   'Ignored prompt target chưa ngắt gradient từ answer qua context.',
                   'Shift owner/mask/EOS/denominator cùng xác định objective thực.'],
        'quiz':[
            quiz('Raw mask[0,0,1,1], inputs=ids[:-1], targets=ids[1:]: target mask?', ['[0,1,1]','[0,0,1]','[1,1,0]','[0,0,0]'],0,'Mask đi theo target token, nên dùng raw_mask[1:].'),
            quiz('Mask direct loss của prompt có nghĩa prompt representations không có gradient không?',
                 ['Có, mọi paths bằng 0','Không; answer loss có thể đi qua attention/context','Có nếu causal','Chỉ output head còn tồn tại'],1,'Mask target khác detach input computation; frozen Parameters cũng là một lựa chọn khác.'),
            quiz('Logits[0,ln2,0],target1: CE derivative?', ['[1,−1,1]','[0,0,0]','[1/4,−1/2,1/4]','[1/2,−1/2,0]'],2,'Softmax=[1/4,1/2,1/4]; trừ one-hot target.'),
            quiz('Teacher forcing trên fixed observed tokens cần REINFORCE để fit token likelihood không?',
                 ['Luôn cần','Cần sample answer trước','Không có gradient được','Không; dùng direct log-softmax/CE theo observed prefixes'],3,'Deployment prefix mismatch là câu hỏi khác tính đúng của gradient supervised objective.')],
        'studio':['Giải thích conditional NLL, teacher forcing và exposure mismatch bằng một conversation.',
                  'Tính CE/shift-mask và suy prompt-context gradient của toy.',
                  'Nộp supervised event, termination, mask/shift owner, denominator và generation evaluation plan.'],
    },
    'sft-data': {
        'num':'SF2','short':'Chat Data & Supervision Spans',
        'title':'Dữ liệu SFT: Chat Template, Roles/Tools, EOS, Spans, Quality & Splits',
        'lede':'Theo một record từ structured messages tới labels, giữ nguyên ý nghĩa context và target.',
        'learn':['Phân biệt full-sequence, completion-only và assistant-only supervision.',
                 'Ghi template/tokenizer/boundary và role/tool target contracts.',
                 'Xử lý cutoff, empty targets, EOT/EOS/PAD và special-token policy.',
                 'Thiết kế provenance, data mixture, dedup/split và scope của small-data findings.'],
        'pre':'B2/B4/SF1; HF1 về feedback/rubric.', 'next':'SF3 packing/counts; SF4 recipe/evaluation; FW3 explicit template example.',
        'lab':'supervision_spans.py','refs':['chat','sft','trl','lima'],
        'summary':['Tên dataset/flag chưa xác định actual label spans sau render/tokenize/cutoff.',
                   'Missing/empty targets và EOS/PAD reuse cần policy/counts rõ.',
                   'Quality/diversity/mix/split phụ thuộc task; LIMA không là quy tắc 1.000 demos universal.'],
        'quiz':[
            quiz('Một completion có assistant/tool/user segments. Completion-only có luôn bằng assistant-only không?',
                 ['Có, vì cùng chuỗi','Không; spans và supervision policy khác','Chỉ cần đổi field name','Mọi tool output đều cần actor loss'],1,'Completion boundary của record khác role-based boundaries trong conversation.'),
            quiz('Vì sao tokenize(prompt) có thể không là prefix IDs của tokenize(prompt+answer)?',
                 ['Causal mask đổi tokenizer','Không bao giờ xảy ra','Token merges hoặc template branches/generation prefix khác','Vì padding luôn ở trái'],2,'Phải đối chiếu actual IDs/spans; đoán theo độ dài text không đủ.'),
            quiz('PAD và EOS dùng cùng ID. Mask mọi token ID ấy có thể làm gì?',
                 ['Bỏ nhầm EOS thật cần được học','Luôn chính xác','Tự sửa stopping','Đổi vocabulary size'],0,'Validity mask và token identity là hai thông tin khác nhau.'),
            quiz('LIMA cho phép kết luận gì ở đây?',
                 ['SFT không bao giờ học kiến thức mới','1.000 demos luôn đủ','Quantity không bao giờ hữu ích','Small-data result/hypothesis có phạm vi; phải kiểm data/task/base/budget'],3,'Không biến nghiên cứu cụ thể thành định luật mọi supervised adaptation.')],
        'studio':['Giải thích role/context/target của một multi-turn conversation có tool call.',
                  'Lập bảng IDs/spans/labels qua boundary divergence và truncation.',
                  'Nộp schema/template/tokenizer/provenance, supervised counts, mixture và split/dedup units.'],
    },
    'sft-packing': {
        'num':'SF3','short':'Packing · Counts · Accumulation',
        'title':'SFT Packing và Chuẩn hóa Loss: Boundaries, Token Weights & Optimizer Steps',
        'lede':'Giữ đúng contexts và đơn vị objective khi đổi layout, microbatch hoặc số ranks.',
        'learn':['Tách continuous stream khỏi independent-example packing.',
                 'Dựng attention/target/position boundaries của hai sequences.',
                 'Tính token mean, example mean và accumulation denominators.',
                 'Ghi valid tokens, schedules và version/backend limits khi đọc trainer.'],
        'pre':'SF1/SF2; PG5 về distributed reduction có thể đọc song song.', 'next':'SF4 PEFT comparison; FW3 source walk; N5 thực hành model.',
        'lab':'packing_reductions.py','refs':['trl','ce','sft'],
        'summary':['EOS/position reset không tự cách ly attention; target transitions cũng cần xử lý.',
                   'Token/example means khác weights khi supervised lengths khác.',
                   'Effective batch count chưa xác định update nếu denominator/optimizer/dropout/clipping khác.'],
        'quiz':[
            quiz('Reset positions ở segment mới nhưng dùng dense causal mask toàn row có tự cách ly attention không?',
                 ['Có vì position0','Có vì EOS','Không; backend cần boundary-aware visibility','Chỉ cần mask loss'],2,'Tokens segment sau vẫn có thể đọc keys segment trước nếu computation cho phép.'),
            quiz('Loss rows[2] và[0,0,0]: token mean và example mean?', ['1 và 1','1 và 0,5','0 và 1','0,5 và 1'],3,'Numerator=2,count=4; example mean=(2+0)/2.'),
            quiz('Raw masks của [BOS,A,EOS,BOS,B,EOS] độc lập theo objective bài?',
                 ['[0,1,1,0,1,1]','[1,1,1,1,1,1] bắt buộc','[0,0,0,1,1,1]','Chỉ cần EOS mask'],0,'Không học transition từ EOS_A tới BOS_B; attention boundaries là yêu cầu riêng.'),
            quiz('Muốn một update token-mean từ nhiều microbatches tại cùng weights, cần gì?',
                 ['Mean mọi local means bất kể counts','Accounting loss sums/global target count và framework scaling rõ','Step optimizer sau từng row rồi gọi tương đương','Luôn chia accumulation thêm một lần'],1,'Equal-weight local means chỉ tương đương khi counts bằng nhau hoặc có correction đúng.')],
        'studio':['Giải thích packing là layout optimization khi nào và khi nào đổi context/objective.',
                  'Vẽ packed visibility/targets/positions rồi tính token/example/microbatch reductions.',
                  'Nộp numerator/counts theo rank/microbatch, step schedule và original-example/token budget.'],
    },
    'sft-adapters': {
        'num':'SF4','short':'LoRA · QLoRA · Recipe Evaluation',
        'title':'SFT với LoRA/QLoRA: Gradient Paths, Rank, Memory, Merge & Đánh giá',
        'lede':'Tách objective khỏi update parameterization và chọn PEFT bằng evidence thay vì một default folklore.',
        'learn':['Suy dA/dB và giải thích zero-update initialization.',
                 'Phân biệt rank, norm, factorization và optimizer trajectories.',
                 'Nêu frozen-base memory/gradient và quantized storage/compute distinction.',
                 'Định nghĩa merge/checkpoint contracts và compare quality/retention/cost.'],
        'pre':'B1/B4, SF1–SF3; TF1 tied weights và S1 accounting.', 'next':'FW3 source-pinned SFT example; DP3 adapter/reference provenance.',
        'lab':'lora_gradients.py','refs':['lora','qlora','lima'],
        'summary':['SFT objective khác lựa chọn full/LoRA Parameters; rank thấp chưa giới hạn norm hoặc forgetting.',
                   'Frozen base giảm một số state nhưng không xóa base computation/activation paths.',
                   'Merge là linear identity có conditions; quantization/runtime không mặc định bitwise tương đương.'],
        'quiz':[
            quiz('h=W0x+sBAx,scalar A=3,B=0,x=2,s=1,upstream=1: dA/dB?', ['0 và 6','6 và 0','0 và 0','3 và 2'],0,'Ax=6 nên dB=6; dA tỷ lệ B=0 ở step đầu.'),
            quiz('Frozen W0 có nghĩa cắt gradient truyền qua layer tới adapter ở trước nó không?',
                 ['Luôn có','Không; frozen Parameter khác detach computation','Có vì không optimizer state','Chỉ khi r lớn'],1,'Vẫn có thể cần activation/recomputation để truyền gradient tới trainable modules trước đó.'),
            quiz('QLoRA trong phạm vi paper chủ yếu tách gì?',
                 ['Mọi tensors đều được train 4-bit','Không có activations','Quantized frozen-base storage với compute dtype/adapters riêng','Không còn base weights'],2,'Không suy 4-bit storage nghĩa 4-bit SGD cho mọi weights/optimizer states.'),
            quiz('Wmerged=W0+sBA cho phép khẳng định gì?',
                 ['Bitwise mọi quantized backends','Mọi runtime không có overhead','Mọi adapter variant merge như nhau','Cùng linear map toán học dưới conditions; dtype/dropout/quantization cần kiểm riêng'],3,'Checkpoint phải ghi base/tokenizer/template, adapter modules/scaling và merge status.')],
        'studio':['Giải thích objective/data và update parameterization là hai choices độc lập.',
                  'Suy LoRA VJP/init, parameter counts, factor scaling và eval merge identity.',
                  'Nộp full-vs-PEFT budget/checkpoint/evaluation plan có task quality, retention và source contracts.'],
    },
}


def new_lessons():
    sections = {}
    for filename in ['transformer.md','sft_objective_data.md','sft_packing_adapters.md']:
        part = read_sections(filename, directory=DATA_DIR)
        if set(part).intersection(sections): raise ValueError('Duplicate TF/SF prose ID')
        sections.update(part)
    if set(sections) != set(METADATA): raise ValueError('TF/SF prose/metadata mismatch')
    output = []
    for lesson_id, m in METADATA.items():
        blocks = [{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']}, *deepcopy(sections[lesson_id])]
        blocks.extend([
            {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
             'prompt':'<p>Tự suy và dự đoán trước khi mở reference. Đổi một assumption rồi giải thích điều gì còn đúng.</p>',
             'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
             'explain':'Analytic finite examples; không là upstream/model training hoặc output đã được đo.'},
            {'t':'summary','items':m['summary']},
            {'t':'reflist','title':'Primary sources và source contracts','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
            {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']} |
                      {'id':lesson_id,'group':'Transformer · Kiến trúc và Gradient' if m['num'].startswith('TF') else 'SFT · Objective, Dữ liệu và Update',
                       'studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    tf = ' → '.join('[TF'+str(i)+'](lesson:'+id+')' for i,id in enumerate(list(METADATA)[:3],1))
    sf = ' → '.join('[SF'+str(i)+'](lesson:'+id+')' for i,id in enumerate(list(METADATA)[3:],1))
    messages = {
        'roadmap':'Sau F6/F7: '+tf+'. Sau B4/F8: '+sf+'. Các bài nối tensor/gradient tới supervised data, masks, packing và parameterization.',
        'resources':'Nhánh nền tảng Transformer: '+tf+'. Nhánh SFT: '+sf+'. Có primary/source pins, finite labs, quiz và các artifact contracts.',
        'g1-attn':'[TF1](lesson:tf-architectures) nối self/cross/encoder/decoder shapes; [TF2](lesson:tf-attention-backward) suy attention VJP và mask/numerical cases.',
        'g1-block':'Đọc tiếp '+tf+' để suy graph/shapes, norm/FFN/rotary identities thay vì coi một recipe là universal. F6 giữ phần cache/chunk contract.',
        'g1-backprop':'[TF2](lesson:tf-attention-backward)/[TF3](lesson:tf-block-geometry) suy gradients trong attention/residual/norm; [SF4](lesson:sft-adapters) suy A/B gradients khi base frozen.',
        'g1-sampling':'[SF1](lesson:sft-objective) suy conditional MLE/masked gradients; [SF2](lesson:sft-data)/[SF3](lesson:sft-packing) tách spans, attention visibility, boundary targets và denominators.',
        'b-sft':'Cụm '+sf+' cung cấp derivations, chat/data contracts, packing/reductions và LoRA/QLoRA evaluation. Mask direct prompt loss chưa detach prompt context.',
        'b-token':'[SF2](lesson:sft-data) có template/token boundary và EOS/EOT/PAD contract; [SF3](lesson:sft-packing) xử lý packed independent examples.',
        'n-llm':'Cụm '+tf+' đào sâu graph của TinyGPT; '+sf+' nối pretraining-style loss tới supervised chat targets và PEFT. CPU/GPU snippets vẫn là bài giảng, không là reproduction upstream.',
        'fw-post':'[SF2](lesson:sft-data)/[SF3](lesson:sft-packing) map labels/boundaries/counts tới SFTTrainer pin. Ví dụ SFT của FW3 dùng template text-only có generation spans khai báo rõ, không dựa vào default mọi checkpoint.',
        'hf-selection':'[SF1](lesson:sft-objective)/[SF2](lesson:sft-data) định nghĩa supervised loss trên dữ liệu sau lọc; filtering recipe và parameter update là hai choices khác nhau.',
        'dpo-contracts':'[SF3](lesson:sft-packing) suy token/example reductions cho SFT; không tự đổi standard DPO sequence gap sang mean. [SF4](lesson:sft-adapters) bổ sung adapter/merge provenance.',
    }
    return {'new_lessons':new_lessons(),
            'insertions':[{'after':'g1-block','ids':list(METADATA)[:3]},{'after':'b-sft','ids':list(METADATA)[3:]}],
            'expansions':{id:[{'t':'p','x':inline(message)}] for id,message in messages.items()},
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Transformer/SFT lessons already registered')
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
            raise ValueError('Stale Transformer/SFT correction: '+change['lesson_id'])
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


def sft_transformer_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst SFT_TRANSFORMER_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=SFT_TRANSFORMER_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Transformer/SFT lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Transformer/SFT insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Transformer/SFT correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Transformer/SFT correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Transformer/SFT expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Transformer/SFT foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
