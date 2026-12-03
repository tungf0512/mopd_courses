"""Tokenization/embedding foundations; educational lab bodies are never imported."""
from copy import deepcopy
import json

from course_paths import REPO_ROOT
from practical_curriculum_v5 import ANCHOR, inline, quiz, read_sections

DATA_DIR = REPO_ROOT / 'curriculum_data/token_embedding_v5'
LAB_DIR = REPO_ROOT / 'labs/token_embedding_v5'
MARKER = '/* Tokenization and Embedding foundations · v5 · 2026-12-03 */'
SOURCES = {
 'unicode':('Unicode UAX15 rev.58 · canonical/compatibility normalization','https://www.unicode.org/reports/tr15/tr15-58.html'),
 'graphemes':('Unicode UAX29 rev.49 · grapheme/text boundary contracts','https://www.unicode.org/reports/tr29/tr29-49.html'),
 'pipeline':('Hugging Face Tokenizers · normalization/pre-tokenization/model/post-processing','https://huggingface.co/docs/tokenizers/pipeline'),
 'bpe':('Sennrich et al. · §3.2, BPE segmentation','https://aclanthology.org/P16-1162.pdf'),
 'tiktoken':('OpenAI tiktoken pinned educational source · byte/rank merge/train','https://github.com/openai/tiktoken/blob/79dc2c0533685b893616c78160b5d9e40876e724/tiktoken/_educational.py'),
 'wordpiece':('Google BERT pinned source · WordpieceTokenizer inference','https://github.com/google-research/bert/blob/eedf5716ce1268e56f0a50264a88cafad334ac61/tokenization.py#L300-L360'),
 'unigram':('Kudo · §3.2–3.4, unigram segmentation and subword regularization','https://aclanthology.org/P18-1007.pdf'),
 'sentencepiece':('Kudo & Richardson · SentencePiece models/normalization/artifacts','https://aclanthology.org/D18-2012.pdf'),
 'embedding':('PyTorch 2.15 · Embedding lookup/padding/frequency/max_norm contract','https://docs.pytorch.org/docs/2.15/generated/torch.nn.Embedding.html'),
 'word2vec':('Mikolov et al. · Skip-gram and negative sampling §2/2.2','https://arxiv.org/html/1310.4546v1'),
 'sbert':('Reimers & Gurevych · sentence pooling/objectives/evaluation §3–4','https://arxiv.org/html/1908.10084v1'),
 'simcse':('Gao et al. · contrastive objective, views and pooling/evaluation','https://arxiv.org/html/2104.08821v2'),
}

METADATA = {
 'tk-text': {
  'num':'TK1','short':'Text · Unicode · Pipeline',
  'title':'Tokenizer từ Văn bản tới IDs: Unicode, Bytes, Normalization, Boundaries & Special Tokens',
  'lede':'Chọn đúng đơn vị và hợp đồng giữ/mất thông tin trước khi đếm tokens hoặc so round-trip.',
  'learn':['Phân biệt byte/code point/code unit/grapheme/token bằng ví dụ tiếng Việt.',
           'Tách NFC/NFD khỏi compatibility normalization và text cleanup.',
           'Theo pipeline/offsets/stream decoding và control-token policies.',
           'Đo efficiency theo distribution, units và tokenizer artifacts.'],
  'pre':'B2; SF2 về chat spans; B1/F1 có thể ôn song song.', 'next':'TK2 BPE/WordPiece; TK3 segmentation probabilities; EM1 vocabulary/model mapping.',
  'lab':'unicode_pipeline.py','refs':['unicode','graphemes','pipeline','sentencepiece'],
  'summary':['Một grapheme có thể chứa nhiều code points/bytes; offsets cần units và normalized/raw reference.',
             'Byte coverage không chứng minh pipeline lossless hoặc model hiểu mọi ngôn ngữ.',
             'Normalizer/pre-tokenizer/model/decoder/special policy cùng xác định tokenizer.'],
  'quiz':[
   quiz('Chữ U+1EAF và a+U+0306+U+0301 có code points/UTF-8 bytes thế nào?',
        ['1/3 và 3/5','Đều 1/1','Đều 3/3','1/5 và 3/3'],0,'Hai dạng canonically equivalent nhưng raw units khác; grapheme segmentation là tầng khác.'),
   quiz('Pipeline strip accents có mặc định round-trip được raw bytes không?',
        ['Có, chỉ cần BPE','Không; normalization có thể mất thông tin, phải nêu round-trip target','Có vì IDs cố định','Chỉ cần vocab lớn'],1,'Coverage ở subword layer không đảo được thông tin preprocessor đã bỏ.'),
   quiz('Vì sao decode từng token byte riêng có thể khác decode cả sequence?',
        ['Vì softmax khác','Vì ID luôn là Unicode character','Một token có thể chứa partial UTF-8; incremental decoder phải giữ bytes chưa đủ','Vì mọi tokenizer lossy'],2,'Ghép bytes rồi decode hoặc incremental UTF-8 đúng khác replacement từng fragment.'),
   quiz('Cùng vocabulary size đủ xác định cùng tokenizer chưa?',
        ['Đủ, vì V bằng nhau','Đủ nếu cùng tên BPE','Đủ nếu IDs là integers','Chưa; normalization/boundaries/rules/ID mapping/decoder còn có thể khác'],3,'Cần artifacts và preprocessing/special-token contract, không chỉ một con số V.')],
  'studio':['Giải thích năm đơn vị text bằng một ví dụ có dấu/emoji và một normalization làm mất thông tin.',
            'Tính byte boundaries, NFC/NFD/NFKC effects và partial-byte decoding.',
            'Nộp raw/normalized/offset/special-token pipeline cùng efficiency slices và artifact versions.'],
 },
 'tk-bpe': {
  'num':'TK2','short':'BPE Training · Rank Encoding',
  'title':'BPE và WordPiece từ Đầu: Weighted Counts, Merge Ranks, Longest Match & Coverage',
  'lede':'Tách học vocabulary khỏi encode inference và tự tính một counterexample longest-prefix.',
  'learn':['Tính weighted adjacent counts và non-overlapping merge passes.',
           'Phân biệt training frequency với fixed merge priorities ở inference.',
           'Dựng BPE khác longest-prefix trên cùng pieces.',
           'Đọc WordPiece greedy/continuation/unknown semantics theo source pin.'],
  'pre':'TK1/B2; F1 counts/probability.', 'next':'TK3 Unigram best/sum/sample; EM1 IDs và embeddings.',
  'lab':'bpe_ranks.py','refs':['bpe','tiktoken','wordpiece'],
  'summary':['Inference BPE dùng learned ranks, không tính lại corpus frequencies trên query.',
             'Có piece abc trong vocabulary chưa buộc mọi abc prefix được chọn.',
             'Pre-boundaries, ties/overlaps và unknown/continuation policies cần pin.'],
  'quiz':[
   quiz('Corpus abab×2,abac×1, character atoms: initial counts ab,ba,ac?',
        ['3,2,1','5,3,1','2,1,1','4,2,0'],1,'abab có hai ab và một ba mỗi occurrence; abac thêm ab,ba,ac.'),
   quiz('Merges cd trước ab trước abc; input abcd. Rank BPE và longest-prefix trên cùng pieces?',
        ['Đều abc,d','Đều ab,cd','BPE ab,cd; longest abc,d','BPE a,b,c,d; longest ab,cd'],2,'cd được merge trước khiến c không còn available để ghép ab+c.'),
   quiz('BPE inference chuẩn của fixture chọn pair bằng gì?',
        ['Merge priority đã học và adjacency hiện tại','Frequency mới tính trên mỗi prompt','Cosine embedding','Target output loss'],0,'Training corpus counts tạo rules/ranks; inference là một procedure trên artifacts cố định.'),
   quiz('Source BERT WordPiece pin cho phép kết luận gì?',
        ['Mọi WordPiece có byte fallback','Nó chính là BPE','Nó cho biết toàn training algorithm','Greedy inference/##/UNK của branch đã đọc; không suy mọi variants'],3,'Source scope là WordpieceTokenizer và preprocessing assumptions được nêu, không là full tokenizer training.')],
  'studio':['Giải thích training merges và encoding ranks khác nhau bằng lời riêng.',
            'Tính hai weighted merge steps, overlap aaa và rank/longest-prefix abcd.',
            'Nộp corpus/alphabet/boundaries/ties/ranks/ID/decoder contract rồi map source pin.'],
 },
 'tk-unigram': {
  'num':'TK3','short':'Segmentation · Likelihood · Units',
  'title':'Unigram Tokenization: Viterbi, Evidence, Sampling & Token/Text Likelihood',
  'lede':'Tách max/sum/sample trên segmentations và không nhầm canonical-path score với decoded-text event.',
  'learn':['Suy fixed-vocabulary Unigram evidence/posterior và Viterbi DP.',
           'Phân biệt segmentation augmentation với LM response sampling.',
           'Tính canonical path khác marginal decoded-text likelihood.',
           'Báo BPB với raw/normalized text/context/termination contracts rõ.'],
  'pre':'TK1/TK2, F1/F2, CL3 về sum/max DP có thể đọc để đối chiếu.', 'next':'EM1 model vocabulary; KD4 cross-tokenizer scoring; F8 evaluation units.',
  'lab':'segmentation_evidence.py','refs':['unigram','sentencepiece'],
  'summary':['Viterbi chọn best segmentation; evidence cộng weights của mọi paths hợp lệ.',
             'Subword q và posterior không tự là một complete-response LM distribution.',
             'BPB đổi units nhưng không tự marginalize paths hoặc sửa khác biệt protocol.'],
  'quiz':[
   quiz('q(a)=q(b)=0,45,q(ab)=0,1. Text ab: evidence và best path?',
        ['0,1 và [ab]','0,2025 và [ab]','0,3025 và [a,b]','1 và [a,b]'],2,'Có hai weights 0,1 và 0,2025; sum khác max.'),
   quiz('Complete canonical path có P=0,3 và alternative cùng decoded text có P=0,2; chỉ hai paths ấy cho text x. Ptext?',
        ['0,3','0,2','0,06','0,5'],3,'Decoded event là union các complete token-sequence events rời nhau.'),
   quiz('Sampling segmentation cho fixed text có tự là sampling response của LM không?',
        ['Không; sample spaces/distributions và objectives khác','Có vì đều tokens','Có nếu cùng seed','Không thể dùng để augmentation'],0,'Cần ghi tokenizer sampling posterior/temperature riêng với autoregressive output distribution.'),
   quiz('Đổi NLL/token sang bits/byte tự giải quyết điều gì?',
        ['Mọi dataset mismatch','Units theo byte denominator khi protocol phù hợp; chưa sửa mọi mismatch','Mọi hidden normalization','Tự tính exact text marginal'],1,'Text/bytes/context/special-token/canonical-path conventions vẫn phải khớp.')],
  'studio':['Giải thích best/sum/sample và canonical-token/decoded-text probabilities.',
            'Suy DP và tính posterior 81/121, text likelihood fixture cùng BPB.',
            'Nộp lattice/q/decoder/termination/evaluation-unit contract cho so hai tokenizers.'],
 },
 'em-lookup': {
  'num':'EM1','short':'Lookup · Gradient · Vocabulary',
  'title':'Embedding từ Lookup tới Gradient: Scatter-Add, Tying, Padding & Vocabulary Changes',
  'lede':'Theo Parameters và các paths để hiểu row nào thật sự có thể học.',
  'learn':['Viết lookup như one-hot multiplication và suy scatter-add khi IDs lặp.',
           'Suy full-softmax output-row gradient khác input lookup sparsity.',
           'Phân biệt tied alias, padding path, freezing và optimizer changes.',
           'Tính ID permutation/vocabulary expansion và checkpoint support contract.'],
  'pre':'B1/B2/B7, TF1 và SF1; TK1/TK2.', 'next':'EM2 objective/geometry; SF4 adapter checkpoints; KD4 action-space alignment.',
  'lab':'lookup_gradients.py','refs':['embedding'],
  'summary':['Repeated IDs cộng gradient, categorical ID number không có semantic distance.',
             'Tied output paths có thể cập nhật rows không có trong input; pad/zero gradient chưa là mọi-optimizer freeze.',
             'Thêm output row đổi softmax denominator dù old weights chưa đổi.'],
  'quiz':[
   quiz('ID2 xuất hiện hai positions với upstream[1,0] và[0,2]. Lookup gradient row2?',
        ['[1,2]','[0,2]','[0,0]','[0,5;1] luôn'],0,'Scatter-add cộng occurrences; frequency scaling chỉ có nếu recipe chọn.'),
   quiz('Một row không có trong input có thể có gradient khi embedding tied LM head không?',
        ['Không bao giờ','Có, qua full-softmax output head','Chỉ nếu input ID âm','Chỉ khi resize vocabulary'],1,'Output normalization chấm toàn vocabulary; lookup là một path riêng.'),
   quiz('Ba zero logits rồi append row thứ tư có logit0, old token probability?',
        ['Vẫn 1/3','Thành 1','Từ 1/3 thành 1/4','Thành 0'],2,'Softmax support/denominator đổi dù old logits giữ nguyên.'),
   quiz('Cùng V nhưng IDs reorder: điều kiện để giữ decoded function trong toy permutation?',
        ['Chỉ đổi embedding rows','Chỉ đổi labels','Không thể có invariance','Đổi đồng bộ encoder/rows/output/labels/special IDs và các mappings liên quan'],3,'Boundary changes không chỉ là permutation; same shapes chưa đủ.')],
  'studio':['Giải thích gather/scatter, dense output gradients và tied shared Parameter bằng một row ít gặp.',
            'Suy lookup/head gradients, tính repeated IDs/permutation/support expansion.',
            'Nộp ID→piece→row, pad/output/optimizer paths và vocabulary migration/checkpoint plan.'],
 },
 'em-objectives': {
  'num':'EM2','short':'Learning Objectives & Geometry',
  'title':'Embedding Học Điều gì? Skip-Gram, Negative Sampling, Similarity & Không nhận dạng',
  'lede':'Đọc geometry theo training objective và metric, không gán semantic guarantee từ một neighbor plot.',
  'learn':['Viết Skip-gram conditional softmax với input/context tables.',
           'Suy negative-sampling score optimum và noise-dependent meaning.',
           'Dựng dot/cosine ranking reversal và nêu norm assumptions.',
           'Phân tích dot-preserving basis transform trong simple untied model.'],
  'pre':'EM1, B1/F2/B7; SF1 CE.', 'next':'EM3 pooling/contrastive/retrieval; TF1 contextual representation.',
  'lab':'objective_geometry.py','refs':['word2vec'],
  'summary':['Negative-sampling sigmoid không tự là normalized context probability.',
             'Dot/cosine/Euclidean dùng norms/angles khác nhau; high cosine chưa là truth/entailment.',
             'Một simple prediction model có thể không nhận dạng duy nhất input-vector geometry.'],
  'quiz':[
   quiz('Toy p=0,5,q=0,25,k=4: negative-sampling optimum score và sigmoid?',
        ['ln2 và 2/3','−ln2 và 1/3','0 và 1/2','0,5 và 0,5'],1,'s*=log[p/(kq)] khác logit(p) của một normalized context classifier.'),
   quiz('Query=[1;0],A=[2;2],B=[0.9;0]: dot và cosine thích ai?',
        ['Đều A','Đều B','Dot A, cosine B','Dot B, cosine A'],2,'Dot có norm contribution; cosine B=1, cosine A=1/√2.'),
   quiz('Trong untied U/V dot-product model, U→UA,V→VA^(−T) giữ gì?',
        ['Cross-table logits, nhưng input cosines có thể đổi','Mọi Transformer outputs vô điều kiện','Mọi cosine bất kể A','Mọi raw coordinates'],0,'Chỉ claim trong simple declared model; tying/norm/regularizers thêm constraints.'),
   quiz('High cosine giữa hai word vectors cho phép suy chắc điều gì?',
        ['Cùng nghĩa','Cùng factual truth','Có cùng sentiment','Chỉ similarity theo representation/metric ấy; semantics cần task labels'],3,'Antonyms/topics/frequency và objective có thể tạo neighbors không phải paraphrases.')],
  'studio':['Giải thích input/context/static/contextual/sentence embeddings không phải cùng object.',
            'Suy SGNS scalar optimum, tính metric reversal và basis invariance counterexample.',
            'Nộp window/noise/table/metric/normalization contract cùng semantic-task evaluation.'],
 },
 'em-sentence': {
  'num':'EM3','short':'Sentence Embeddings & Retrieval',
  'title':'Từ Hidden States tới Sentence Embeddings: Pooling, Contrastive Loss & Retrieval Metrics',
  'lede':'Biến một vector thành representation có thể dùng lại bằng objective, preprocessing và metric contract rõ.',
  'learn':['Định nghĩa masked pooling/layer/prefix và query-document compatibility.',
           'Suy contrastive score gradient và nêu false-negative/view assumptions.',
           'Chứng minh unit-vector dot/cosine/Euclidean ranking relation.',
           'Phân biệt MRR/recall/hit/STS và downstream factual quality.'],
  'pre':'EM1/EM2, TF1/SF2, F2/B7.', 'next':'HF7 independent evaluation; RM3 calibration; source-reading artifact theo model được chọn.',
  'lab':'sentence_retrieval.py','refs':['sbert','simcse'],
  'summary':['Arbitrary pooled LM states chưa được chứng nhận semantic retrieval embeddings.',
             'Contrastive probability là chọn positive trong sampled candidate set, chưa là calibrated relevance toàn corpus.',
             'Metric/index/prefix/pooling/corpus cần khớp; retrieval similarity chưa là factual correctness.'],
  'quiz':[
   quiz('Rows[2,0],[0,2],[100,100],pooling mask[1,1,0]: masked mean?',
        ['[34,34]','[2,2]','[1,1]','[0,0]'],2,'Chỉ cộng valid rows và chia số valid positions.'),
   quiz('Unit nonzero vectors: squared Euclidean distance bằng gì?',
        ['Cosine','2+2cos','Luôn 1','2−2cos'],3,'Trên cùng exact candidate set, distance ranking tương đương cosine ranking đảo chiều sort.'),
   quiz('Query có ba relevant documents, top2 lấy được một. Recall@2 và hit@2?',
        ['1/3 và 1','1/2 và 1/2','1 và 1','1/3 và 1/3'],0,'Recall denominator là relevant set, hit hỏi có ít nhất một relevant.'),
   quiz('In-batch negative có thể cần kiểm gì?',
        ['Mọi candidate khác đều chắc irrelevant','False negatives/duplicates/positive semantics và sampling','Không cần labels','Batch lớn chỉ scale learning rate'],1,'Candidate set/method chọn negatives là một phần objective và cost.')],
  'studio':['Giải thích token row, contextual state và sentence vector bằng một pipeline retrieval.',
            'Tính pooling, contrastive derivatives, unit metrics và MRR/recall/hit fixtures.',
            'Nộp model/query-doc prefixes/layer/pooling/index/corpus/relevance/holdout contract.'],
 },
}


def new_lessons():
    sections = {}
    for filename in ['tokenization.md','embeddings.md']:
        part = read_sections(filename,directory=DATA_DIR)
        if set(part).intersection(sections): raise ValueError('Duplicate TK/EM prose ID')
        sections.update(part)
    if set(sections)!=set(METADATA): raise ValueError('TK/EM prose/metadata mismatch')
    output=[]
    for id,m in METADATA.items():
        blocks=[{'t':'meaning','why':m['lede'],'learn':m['learn'],'pre':m['pre'],'next':m['next']},*deepcopy(sections[id])]
        blocks.extend([
          {'t':'code','title':m['num']+' · Lab CPU hữu hạn','lang':'Python · standard library',
           'prompt':'<p>Tự suy và dự đoán trước khi mở reference. Đổi một assumption rồi giải thích kết luận nào còn đúng.</p>',
           'solution':(LAB_DIR/m['lab']).read_text(encoding='utf-8'),
           'explain':'Code tham chiếu hữu hạn, không là production tokenizer/embedding model hoặc kết quả đã đo.'},
          {'t':'summary','items':m['summary']},
          {'t':'reflist','title':'Primary sources và source pin','items':[{'t':SOURCES[k][0],'u':SOURCES[k][1]} for k in m['refs']]},
          {'t':'quiz','qs':m['quiz']},
        ])
        output.append({k:m[k] for k in ['num','short','title','lede']}|{'id':id,'group':'Tokenization · Pipeline và Xác suất' if m['num'].startswith('TK') else 'Embedding · Gradient, Hình học và Retrieval','studioPrompts':m['studio'],'blocks':blocks})
    return output


def curriculum_data():
    tk=' → '.join('[TK'+str(i)+'](lesson:'+id+')' for i,id in enumerate(list(METADATA)[:3],1))
    em=' → '.join('[EM'+str(i)+'](lesson:'+id+')' for i,id in enumerate(list(METADATA)[3:],1))
    messages={
      'roadmap':'Sau B2, nhánh Tokenization: '+tk+'; nhánh Embedding: '+em+'. Học pipeline/action events trước khi diễn giải probabilities hoặc vector similarities.',
      'resources':'Lộ trình mới '+tk+' và '+em+' có finite examples, labs, sources, quiz và artifact contracts.',
      'b-token':'Đọc tiếp '+tk+' và '+em+'. B2 là phần nhập môn; các bài mới phân biệt text/segmentation/model events và static/contextual/sentence representations.',
      'b-linalg':'[EM1](lesson:em-lookup) dùng one-hot/gather/scatter; [EM2](lesson:em-objectives) có metric/basis invariance; [EM3](lesson:em-sentence) suy unit-vector ranking equivalence.',
      'tf-architectures':'[EM1](lesson:em-lookup) suy concrete lookup/head gradients và vocab expansion; [EM2](lesson:em-objectives)/[EM3](lesson:em-sentence) tách static/contextual/sentence geometry.',
      'g1-info':'[TK3](lesson:tk-unigram) tách Viterbi/evidence, canonical token path và marginal decoded text; [EM2](lesson:em-objectives) suy data-versus-noise score khác context softmax probability.',
      'g1-sampling':'[TK3](lesson:tk-unigram) giải canonical-token NLL, decoded-text event và BPB contracts; tokenizing một response khác sampling response.',
      'sft-data':'[TK1](lesson:tk-text)/[TK2](lesson:tk-bpe) giải raw/normalized offsets và boundaries; [EM1](lesson:em-lookup) giải vocabulary expansion/head mapping khi thay special tokens.',
      'sft-adapters':'[EM1](lesson:em-lookup) nêu embedding/head/vocab migration và tied paths: adapter artifacts phải giữ đúng rows mới và mappings cần thiết.',
      'n-llm':'[TK1](lesson:tk-text) phân biệt character/byte/grapheme/token; [TK2](lesson:tk-bpe)/[TK3](lesson:tk-unigram) đào sâu subword models; [EM1](lesson:em-lookup) suy tied lookup/head paths.',
      'kd-contracts':'[TK3](lesson:tk-unigram) phân biệt canonical-token path với text event; [EM1](lesson:em-lookup) nêu ID permutation không đồng nghĩa đổi segmentation. Giữ exact action/prefix contract khi so token probabilities.',
    }
    return {'new_lessons':new_lessons(),'insertions':[{'after':'b-token','ids':list(METADATA)}],
            'expansions':{id:[{'t':'p','x':inline(message)}] for id,message in messages.items()},
            'corrections':json.loads((DATA_DIR/'related_corrections.json').read_text(encoding='utf-8')),
            'source_read_date':'2026-12-03','runtime_validation':'NOT_RUN_AT_USER_REQUEST'}


def apply_to_catalogue(catalogue):
    """Authoring transform only; no browser, lab body or test runner is executed."""
    output = deepcopy(catalogue)
    data = curriculum_data()
    if {l['id'] for l in output}.intersection(METADATA):
        raise ValueError('Tokenization/Embedding lessons already registered')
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
            raise ValueError('Stale Tokenization/Embedding correction: '+change['lesson_id'])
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


def token_embedding_html(text):
    if MARKER in text:
        return text
    payload=json.dumps(curriculum_data(),ensure_ascii=False).replace('</','<\\/')
    script=MARKER+'\nconst TOKEN_EMBEDDING_FOUNDATIONS = '+payload+';\n'+r"""{
  const data=TOKEN_EMBEDDING_FOUNDATIONS, ids=new Set(LESSONS.map(l=>l.id));
  for(const lesson of data.new_lessons){
    if(ids.has(lesson.id))throw new Error('Duplicate Tokenization/Embedding lesson: '+lesson.id);
    ids.add(lesson.id);
  }
  const planned=new Map(data.new_lessons.map(l=>[l.id,l]));
  for(const group of data.insertions){
    const insertion=LESSONS.findIndex(l=>l.id===group.after);
    if(insertion<0)throw new Error('Missing Tokenization/Embedding insertion anchor: '+group.after);
    LESSONS.splice(insertion+1,0,...group.ids.map(id=>planned.get(id)));
  }
  const lookup=new Map(LESSONS.map(l=>[l.id,l]));
  const canonical=value=>Array.isArray(value)?value.map(canonical):
    value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
  for(const change of data.corrections){
    let target=lookup.get(change.lesson_id);
    if(!target)throw new Error('Tokenization/Embedding correction references missing lesson: '+change.lesson_id);
    for(const key of change.path.slice(0,-1))target=target[key];
    const key=change.path[change.path.length-1];
    if(JSON.stringify(canonical(target[key]))!==JSON.stringify(canonical(change.old)))
      throw new Error('Stale Tokenization/Embedding correction: '+change.lesson_id+' / '+change.path.join('.'));
    target[key]=change.new;
  }
  for(const [id,blocks] of Object.entries(data.expansions)){
    const lesson=lookup.get(id);
    if(!lesson)throw new Error('Tokenization/Embedding expansion references missing lesson: '+id);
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
        raise ValueError('Missing final registration anchor for Tokenization/Embedding foundations')
    return text.replace(ANCHOR,script+ANCHOR,1)
