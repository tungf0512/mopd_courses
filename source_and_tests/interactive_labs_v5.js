/* Finite teaching models. No network, training, user tracking or progress mutations. */
function courseLabCompute(key, v) {
  const log = Math.log, exp = Math.exp, sum = xs => xs.reduce((a,b) => a+b,0);
  const sq = x => x*x, clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  const xlogx = x => x === 0 ? 0 : x*log(x);
  const entropy = p => -xlogx(p)-xlogx(1-p);
  const sigmoid = x => x >= 0 ? 1/(1+exp(-x)) : exp(x)/(1+exp(x));
  const softplus = x => Math.max(x,0)+Math.log1p(exp(-Math.abs(x)));
  const softmax = xs => { const m=Math.max(...xs), es=xs.map(x=>exp(x-m)); return es.map(x=>x/sum(es)); };
  const f = courseLabNumber;
  const out = (target, rows, steps, explanation, chart=[]) => ({target, rows, steps, explanation, chart});
  const bars = (labels,values) => labels.map((label,i)=>({label,value:values[i]}));
  switch(key) {
    case 'js_mixture': {
      const {p,q,w}=v, other=1-w;
      const a=w*p+other*q, b=w*(1-p)+other*(1-q);
      const term=(x,y)=>x===0 ? 0 : x*log(x/y);
      const toMix=x=>Math.max(0,term(x,a)+term(1-x,b));
      const left=toMix(p), right=toMix(q), bound=entropy(w);
      const js=p===q ? 0 : clamp(w*left+other*right,0,bound);
      const within=w*entropy(p)+other*entropy(q);
      return out(js,[['M(“có”)',a,''],['KL(P‖M)',left,'nat'],['KL(Q‖M)',right,'nat'],['JS',js,'nat'],['JS theo bit',js/log(2),'bit'],['Cận h(λ)',bound,'nat']],
        [['Trộn xác suất',`M(“có”) = ${f(w)} × ${f(p)} + ${f(other)} × ${f(q)} = ${f(a)}`],
         ['Cộng hai phần có trọng số',`${f(w*left)} + ${f(other*right)} ≈ ${f(js)} nat`],
         ['Đối chiếu bằng entropy',`H(M) − H(X|B) ≈ ${f(entropy(a))} − ${f(within)} ≈ ${f(js)} nat`]],
        p===q ? 'Quan sát token không giúp đoán nguồn vì cả hai nguồn có cùng phân phối.' :
        Math.abs(p-q)===1 ? 'Token xác định hoàn toàn nguồn sinh. JS bằng độ bất định ban đầu h(λ).' :
        'Hai nguồn có kết quả chung nên sau khi xem token vẫn có thể còn phân vân về nguồn sinh.',
        bars(['JS','Cận h(λ)'],[js,bound]));
    }
    case 'information': {
      const h=entropy(v.p), ce=-v.p*log(v.q)-(1-v.p)*log(1-v.q), kl=ce-h;
      return out(kl,[['H(p)',h,'nats'],['CE(p,q)',ce,'nats'],['KL(p||q)',kl,'nats'],['exp(CE)',exp(ce),'']],
        [['Tính entropy target',`−p ln p−(1−p)ln(1−p) = ${f(h)}`],['Chấm model bằng target law',`−p ln q−(1−p)ln(1−q) = ${f(ce)}`],['Tách phần sai khác',`KL = CE−H = ${f(kl)}`]],
        'Khi q=p, cross-entropy chạm entropy của target và KL bằng 0. Entropy của target không đổi khi chỉ chỉnh q.',bars(['H','CE','KL'],[h,ce,kl]));
    }
    case 'mutual_information': {
      const hc=entropy(v.match), mi=log(2)-hc;
      return out(mi,[['H(X)=H(Y)',log(2),'nats'],['H(Y|X)',hc,'nats'],['I(X;Y)',mi,'nats'],['KL giữa hai marginals',0,'nats']],
        [['Joint law',`P(00)=P(11)=${f(v.match/2)}; P(01)=P(10)=${f((1-v.match)/2)}`],['Entropy có điều kiện',`H(Y|X)=H_Bernoulli(match)=${f(hc)}`],['Lượng phụ thuộc',`I=H(Y)−H(Y|X)=${f(mi)}`]],
        'Cả match=0 lẫn match=1 đều xác định Y từ X. Cùng marginals không có nghĩa là độc lập.',bars(['H(Y)','H(Y|X)','I'],[log(2),hc,mi]));
    }
    case 'softmax': {
      const logits=[0,v.d,-1].map(x=>x/v.temp), ps=softmax(logits), h=-sum(ps.map(xlogx));
      return out(ps[1],[['p(A)',ps[0],''],['p(B)',ps[1],''],['p(C)',ps[2],''],['Entropy',h,'nats']],
        [['Chia logits cho T',logits.map(f).join(', ')],['Trừ max trước khi exp',`max=${f(Math.max(...logits))}; dịch chung không đổi probabilities`],['Chuẩn hóa',`p(B)=exp(zB−max)/Σ exp(zi−max)=${f(ps[1])}`]],
        'T thấp làm phân phối nhọn hơn nhưng giữ nguyên thứ tự logits. Xác suất cao trong ví dụ này không là độ đúng của một câu trả lời.',bars(['A','B','C'],ps));
    }
    case 'bayes': {
      const tp=1000*v.prior*v.tpr, fp=1000*(1-v.prior)*v.fpr, ppv=tp/(tp+fp);
      return out(ppv,[['True positives / 1000',tp,'kỳ vọng'],['False positives / 1000',fp,'kỳ vọng'],['P(true|positive)',ppv,'']],
        [['Số positive thật',`1000×prior×TPR=${f(tp)}`],['Số positive giả',`1000×(1−prior)×FPR=${f(fp)}`],['Điều kiện hóa',`TP/(TP+FP)=${f(ppv)}`]],
        'Base rate thay đổi precision ngay cả khi TPR và FPR không đổi. Các số đếm ở đây là kỳ vọng nên có thể không nguyên.',bars(['TP','FP'],[tp,fp]));
    }
    case 'mc': {
      const se=v.sigma/Math.sqrt(v.n), half=1.96*se;
      return out(se,[['Standard error',se,''],['Nửa độ rộng khoảng 95%',half,''],['Số mẫu IID',v.n,'']],
        [['Variance trung bình',`σ²/n=${f(sq(v.sigma)/v.n)}`],['Standard error',`σ/√n=${f(se)}`],['Mốc Normal',`1.96×SE=${f(half)}; tăng n 4 lần mới giảm SE còn một nửa`]],
        'Khoảng đối xứng này dùng giả định Normal và σ biết trước. Nó không xử lý bias, dependence hoặc các mẫu bị chọn lọc.',bars(['σ','SE','1.96 SE'],[v.sigma,se,half]));
    }
    case 'importance': {
      const wA=v.p/v.q,wB=(1-v.p)/(1-v.q), ew2=v.q*sq(wA)+(1-v.q)*sq(wB), ess=100/ew2;
      return out(v.p,[['Mean không sửa',v.q,''],['Mean đã sửa',v.p,''],['w(A)',wA,''],['N/E[w²], N=100',ess,'proxy']],
        [['Radon–Nikodym ratio ở hai actions',`wA=${f(wA)}, wB=${f(wB)}`],['Lấy expectation theo behavior',`q×wA×1+(1−q)×wB×0=${f(v.p)}`],['Concentration proxy',`E_q[w²]=${f(ew2)}; 100/E_q[w²]=${f(ess)}`]],
        'Chỉnh expectation đúng không loại bỏ variance. Proxy population này khác ESS tính từ một batch hữu hạn.',bars(['Mean behavior','Mean target'],[v.q,v.p]));
    }
    case 'prefix': {
      const wrong=v.rootB*v.leafP,right=v.rootP*v.leafP;
      return out(wrong,[['Chỉ sửa action cuối',wrong,''],['Sửa cả prefix và action',right,''],['Target P(L,A)',right,'']],
        [['Prefix trong data',`P_b(L)=${f(v.rootB)}`],['Action ratio chỉ sửa conditional law',`E_b[w_leaf 1(L,A)]=P_b(L)P_π(A|L)=${f(wrong)}`],['Sửa cả đường đi',`P_π(L)P_π(A|L)=${f(right)}`]],
        'Token/action importance ratio không tự sửa phân phối states hoặc prefixes đã được rollout bởi policy khác.',bars(['Action-only','Full path'],[wrong,right]));
    }
    case 'projection': {
      const a=v.angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a),res=Math.abs(y);
      return out(res,[['Thành phần trên trục x',x,''],['Norm residual',res,''],['Norm vector',1,'']],
        [['Vector đơn vị',`u=(cos θ,sin θ)=(${f(x)},${f(y)})`],['Chiếu trực giao',`Pu=(cos θ,0); u−Pu=(0,sin θ)`],['Pythagoras',`||Pu||²+||u−Pu||²=${f(sq(x)+sq(y))}`]],
        'Projection giữ phần nằm trong subspace. Residual đo phần không biểu diễn được bởi subspace đó.',bars(['||projection||','||residual||'],[Math.abs(x),res]));
    }
    case 'lowrank': {
      const rank=+v.rank,ss=[4,v.middle,1],total=sum(ss.map(sq)),err=sum(ss.slice(rank).map(sq));
      return out(err,[['Squared Frobenius error',err,''],['Năng lượng giữ lại',(total-err)/total,''],['Rank',rank,'']],
        [['Spectrum đã sắp giảm',`σ=[${ss.map(f).join(', ')}]`],['Giữ r singular directions',`r=${rank}; discarded=[${ss.slice(rank).map(f).join(', ')}]`],['Eckart–Young, Frobenius',`||W−W_r||²_F=Σ_discarded σ²=${f(err)}`]],
        'Low-rank approximation của một ma trận không tự cho biết chất lượng fine-tuning của một neural network.',bars(['Giữ lại','Bỏ đi'],[total-err,err]));
    }
    case 'backprop': {
      const z=v.w*v.x,e=z-v.y,L=.5*sq(e),gx=v.mode==='detach'?0:e*v.w,gw=v.mode==='normal'?e*v.x:0;
      return out(gx,[['Forward loss',L,''],['Gradient tới x',gx,''],['Gradient trainable w',v.mode==='freeze'?'w bị freeze':gw,'']],
        [['Forward',`z=w×x=${f(z)}; L=½(z−y)²=${f(L)}`],['Chain rule trước can thiệp graph',`∂L/∂x=(z−y)w=${f(e*v.w)}; ∂L/∂w=(z−y)x=${f(e*v.x)}`],['Áp graph contract',v.mode==='detach'?'detach(z): đường gradient tới cả x và w bị ngắt trong ví dụ.':v.mode==='freeze'?'Freeze w: không tích lũy grad cho w; đường qua phép nhân tới x vẫn còn.':'Cả x và w nhận gradient.']],
        'Đây là VJP đại số của một graph nhỏ. “0” ở chế độ detach chỉ gradient truyền qua nhánh này; autograd có thể biểu diễn bằng None.',bars(['∂L/∂x','∂L/∂w trainable'],[gx,gw]));
    }
    case 'gradient': {
      const mult=1-v.eta*v.curvature,next=mult*v.theta,before=.5*v.curvature*sq(v.theta),after=.5*v.curvature*sq(next);
      return out(after,[['θ tiếp theo',next,''],['Loss trước',before,''],['Loss sau',after,''],['|1−ηc|',Math.abs(mult),'']],
        [['Gradient',`g=cθ=${f(v.curvature*v.theta)}`],['Update',`θ′=(1−ηc)θ=${f(next)}`],['Loss và stability',`L′=½cθ′²=${f(after)}; |1−ηc| ${Math.abs(mult)<1?'<':'≥'} 1`]],
        'Với quadratic một chiều c>0, |1−ηc|<1 bảo đảm co sai số. |1−ηc|=1 là biên, không là hội tụ nói chung.',bars(['Loss trước','Loss sau'],[before,after]));
    }
    case 'momentum': {
      const m=v.beta*v.old+(1-v.beta)*v.g;
      return out(m,[['m mới',m,''],['Hướng bước momentum',-m,''],['Hướng bước SGD',-v.g,'']],
        [['Phần lịch sử',`β m_old=${f(v.beta*v.old)}`],['Phần gradient mới',`(1−β)g=${f((1-v.beta)*v.g)}`],['Cộng EMA',`m_new=${f(m)}; bước descent cùng dấu với −m_new`]],
        'Momentum có thể còn đi theo lịch sử khi gradient vừa đổi dấu. Đây là một bước EMA, chưa gồm learning rate hoặc Nesterov.',bars(['−g','−m'],[-v.g,-m]));
    }
    case 'adam': {
      const m=(1-.9**v.t)*v.g,vv=(1-.99**v.t)*sq(v.g),mh=m/(1-.9**v.t),vh=vv/(1-.99**v.t),step=mh/(Math.sqrt(vh)+v.eps);
      return out(step,[['m_t',m,''],['v_t',vv,''],['m_hat',mh,''],['Normalized direction',step,'']],
        [['EMA từ zero với g hằng',`m=(1−0.9^t)g=${f(m)}; v=(1−0.99^t)g²=${f(vv)}`],['Bias correction',`m̂=${f(mh)}; v̂=${f(vh)}`],['Chia theo scale',`m̂/(√v̂+ε)=${f(step)}; update thực là −η nhân giá trị này`]],
        'Gradient hằng chỉ giúp nhìn bias correction. Adam với gradient thay đổi, weight decay hoặc epsilon convention khác cần contract riêng.',bars(['g','Normalized direction'],[v.g,step]));
    }
    case 'normalization': {
      const xs=[v.a,0,v.b],mean=sum(xs)/3,variance=sum(xs.map(x=>sq(x-mean)))/3,norm2=sq(v.scale)*3*variance/(variance+v.eps);
      return out(norm2,[['Mean',mean,''],['Population variance',variance,''],['||output||²',norm2,''],['Giới hạn khi variance tăng',3*sq(v.scale),'']],
        [['Gom theo feature axis',`x=[${xs.map(f).join(', ')}]; μ=${f(mean)}`],['Population variance',`σ²=(1/3)Σ(x−μ)²=${f(variance)}`],['Norm sau scale, bias=0',`||y||²=scale²×3σ²/(σ²+ε)=${f(norm2)}`]],
        'Bound này cho vector chuẩn hóa với scale đã cố định. Nó không chặn toàn bộ Q-network khi các layers và scale vẫn học.',bars(['||output||²','3×scale²'],[norm2,3*sq(v.scale)]));
    }
    case 'attention': {
      const ids=v.mask==='empty'?[]:v.mask==='causal'?[0,1]:[0,1,2],ks=[-1,0,1],vs=[-1,0,2],ps=ids.length?softmax(ids.map(i=>v.q*ks[i])):[],context=ids.length?sum(ps.map((p,j)=>p*vs[ids[j]])):'Không xác định';
      return out(ids.length,[['Số keys hợp lệ',ids.length,''],['Attention context',context,''],['Query position',1,'']],
        [['Mask trước softmax',`Keys được giữ: ${ids.length?ids.join(', '):'không có'}`],['Scores và probabilities',ids.length?`scores=[${ids.map(i=>f(v.q*ks[i])).join(', ')}]; p=[${ps.map(f).join(', ')}]`:'All-masked row không có probability law để chuẩn hóa.'],['Weighted sum',ids.length?`Σ p_i V_i=${f(context)}`:'Cần xử lý hàng rỗng theo API; không được xem softmax toàn −∞ là uniform.']],
        'd_k=1 nên hệ số 1/√d_k bằng 1. Causal row ở position 1 chỉ được đọc positions 0 và 1.',bars(ids.map(i=>'key '+i),ps));
    }
    case 'rope': {
      const a=v.omega*v.shift,b=v.omega*(v.shift+v.delta),dot=Math.cos(a)*Math.cos(b)+Math.sin(a)*Math.sin(b);
      return out(dot,[['Dot sau rotation',dot,''],['cos(ωΔ)',Math.cos(v.omega*v.delta),''],['Relative offset',v.delta,'']],
        [['Quay cùng một basis vector',`q=(cos ${f(a)},sin ${f(a)}); k=(cos ${f(b)},sin ${f(b)})`],['Dot product',`cos a cos b+sin a sin b=${f(dot)}`],['Đổi common shift',`cos(b−a)=cos(ωΔ); shift chung triệt tiêu trong identity này`]],
        'Một frequency hai chiều minh họa relative phase. Long-context extrapolation của một model thật còn phụ thuộc training và nhiều frequencies.',bars(['Dot','cos(ωΔ)'],[dot,Math.cos(v.omega*v.delta)]));
    }
    case 'kv': {
      const bytes=2*32*(+v.length)*(+v.heads)*128*(+v.bytes),mib=bytes/2**20,baseline=mib*32/(+v.heads);
      return out(mib,[['KV payload',mib,'MiB'],['Payload nếu 32 KV heads',baseline,'MiB'],['Tỷ lệ so với MHA 32 heads',(+v.heads)/32,'']],
        [['Đếm hai tensors K,V',`2×32 layers×${v.length} tokens×${v.heads} KV heads×128 head_dim`],['Đổi sang bytes',`elements×${v.bytes} bytes=${bytes}`],['Đổi MiB',`bytes/2²⁰=${f(mib)} MiB`]],
        'Batch=1; chưa gồm allocator overhead, page padding, scales quantization hoặc model weights. Payload không là latency.',bars(['GQA/MQA đã chọn','MHA 32 heads'],[mib,baseline]));
    }
    case 'attention_cost': {
      const L=+v.length,B=v.mode==='tokens'?16384/L:16,elements=B*L*L,ratio=elements/(16*1024**2);
      return out(ratio,[['Batch size',B,''],['Tổng tokens',B*L,''],['B×L²',elements,'score elements / head'],['Tỷ lệ baseline',ratio,'']],
        [['Chọn budget',v.mode==='tokens'?'Giữ B×L=16,384 tokens':'Giữ B=16 sequences'],['Đếm pair positions',`B×L²=${elements}`],['So baseline B=16,L=1024',`ratio=${f(ratio)}`]],
        'Đây là số cặp attention dense; FlashAttention tránh materialize toàn score matrix nhưng không biến phép tính dense thành linear về L khi B cố định.',bars(['Baseline','Đã chọn'],[1,ratio]));
    }
    case 'lora': {
      const count=(+v.rank)*((+v.din)+(+v.dout)),full=(+v.din)*(+v.dout);
      return out(count,[['LoRA parameters',count,''],['Full matrix parameters',full,''],['Tỷ lệ LoRA/full',count/full,'']],
        [['Factorization',`ΔW=B A; A: r×din, B: dout×r`],['Đếm parameters',`r(din+dout)=${count}`],['So ma trận đầy đủ',`din×dout=${full}; tỷ lệ=${f(count/full)}`]],
        'Chỉ một projection, không bias hoặc optimizer states. Nếu rank lớn, factorization có thể không tiết kiệm parameters.',bars(['LoRA','Full matrix'],[count,full]));
    }
    case 'teacher_mix': {
      const w=v.weight,arith=w*v.a+(1-w)*v.b,A=v.a**w*v.b**(1-w),B=(1-v.a)**w*(1-v.b)**(1-w),geo=A/(A+B);
      return out(geo,[['Arithmetic target P(A)',arith,''],['Geometric target P(A)',geo,''],['Normalizer geometric',A+B,'']],
        [['Arithmetic mixture',`w a+(1−w)b=${f(arith)}`],['Geometric scores',`sA=a^w b^(1−w)=${f(A)}; sB=${f(B)}`],['Normalize',`P_geo(A)=sA/(sA+sB)=${f(geo)}`]],
        'Với weights cố định và unrestricted student, tổng forward KL(T||S) dẫn tới arithmetic target; tổng reverse KL(S||T) dẫn tới geometric target. Restricted capacity cần tối ưu riêng.',bars(['Arithmetic A','Geometric A'],[arith,geo]));
    }
    case 'routing': {
      const u=v.domain,w=v.weight,q1=u*.9+(1-u)*.4,q2=u*.3+(1-u)*.8,soft=w*q1+(1-w)*q2,hard=w>=.5?q1:q2,oracle=u*.9+(1-u)*.8;
      return out(soft,[['Soft routing proxy',soft,''],['Hard routing proxy',hard,''],['Oracle biết domain',oracle,''],['Teacher 1 / teacher 2',`${f(q1)} / ${f(q2)}`,'']],
        [['Chất lượng theo domain giả định',`T1: (0.9,0.4); T2: (0.3,0.8); domain A share=${f(u)}`],['Average quality từng teacher',`q1=${f(q1)}; q2=${f(q2)}`],['Route',`soft=wq1+(1−w)q2=${f(soft)}; hard chọn ${w>=.5?'T1':'T2'}`]],
        'Các quality scores được cho trước để phân tích lựa chọn. Đây không đo chất lượng distilled student hoặc chứng minh learned router đạt oracle.',bars(['Soft','Hard','Oracle'],[soft,hard,oracle]));
    }
    case 'return': {
      const terms=[1,2*v.gamma,10*sq(v.gamma)],G=sum(terms);
      return out(G,[['G₀',G,''],['Reward tức thời',1,''],['Phần discounted tương lai',G-1,'']],
        [['Reward sequence',`r=[1,2,10]; γ=${f(v.gamma)}`],['Discount từng mốc',`1, 2γ=${f(terms[1])}, 10γ²=${f(terms[2])}`],['Cộng return',`G₀=1+2γ+10γ²=${f(G)}`]],
        'Đây là một trajectory ba bước. Expected value lấy expectation trên nhiều trajectories; γ=1 vẫn hợp lệ cho ví dụ hữu hạn này.',bars(['r0','γr1','γ²r2'],terms));
    }
    case 'td': {
      const b=v.boundary==='terminal'?0:1,y=1+.9*b*v.next;
      return out(y,[['TD target',y,''],['Bootstrap mask',b,''],['TD error nếu Q=1',y-1,'']],
        [['Reward và discount',`r=1, γ=0.9`],['Chọn bootstrap contract',b?'Timeout do giới hạn thu thập: vẫn bootstrap từ final observation hợp lệ.':'True terminal: phần tương lai bằng 0.'],['Target',`y=r+γ b V_next=${f(y)}`]],
        'Truncation chỉ bootstrap khi observation cuối và định nghĩa task cho phép. Không dùng observation reset của episode kế tiếp.',bars(['Reward','Bootstrap term','Target'],[1,.9*b*v.next,y]));
    }
    case 'gae': {
      const b=+v.bootstrap,d0=1+.9*.5-1,d1=2+.9*b*1-.5,A=d0+.9*v.lambda*d1;
      return out(A,[['δ₀',d0,''],['δ₁',d1,''],['A₀ GAE',A,''],['Value target A₀+V₀',A+1,'']],
        [['TD residuals',`V=[1,0.5,1]; δ0=${f(d0)}, δ1=${f(d1)}`],['Backward trace',`A1=δ1; A0=δ0+γλA1`],['Thay số',`A0=${f(d0)}+0.9×${f(v.lambda)}×${f(d1)}=${f(A)}`]],
        'Các value estimates cố định. Thay λ đổi cách trộn residuals, không tự cải thiện một critic sai.',bars(['δ0','γλδ1','A0'],[d0,.9*v.lambda*d1,A]));
    }
    case 'ppo': {
      const clipped=clamp(v.ratio,1-v.eps,1+v.eps),raw=v.ratio*v.adv,other=clipped*v.adv,L=Math.min(raw,other);
      return out(L,[['rA',raw,''],['clip(r)A',other,''],['Surrogate cần maximize',L,''],['Loss nếu minimize',-L,'']],
        [['Clipped ratio',`clip(${f(v.ratio)},${f(1-v.eps)},${f(1+v.eps)})=${f(clipped)}`],['Nhân advantage có dấu',`rA=${f(raw)}; clip(r)A=${f(other)}`],['Chọn min',`min(${f(raw)},${f(other)})=${f(L)}`]],
        'Đổi dấu A để thấy clipping bất đối xứng theo hướng update. Clipping một sample không bảo đảm KL hoặc true return của cả policy.',bars(['rA','clip(r)A','min'],[raw,other,L]));
    }
    case 'group': {
      const rewards=[1,1,1,v.last],total=sum(rewards),mean=total/4,den=v.std==='sample'?3:4,sd=Math.sqrt(sum(rewards.map(x=>sq(x-mean)))/den),coeff=rewards.map(x=>(x-(v.base==='loo'?(total-x)/3:mean))/(sd+1e-8));
      return out(coeff[3],[['Group mean',mean,''],['Standard deviation',sd,''],['Coefficient rollout 4',coeff[3],''],['Tổng coefficients',sum(coeff),'']],
        [['Group rewards',`[${rewards.map(f).join(', ')}]; mean=${f(mean)}`],['Convention của std',`${v.std==='sample'?'n−1':'n'} denominator; sd=${f(sd)}`],['Center và scale',`baseline=${v.base==='loo'?'leave-one-out mean':'group mean'}; c4=${f(coeff[3])}`]],
        'Khi mọi reward bằng nhau, coefficients bằng 0 trong công thức này. LOO numerator ở đây vẫn dùng cùng group std, không phải một estimator mặc định của mọi GRPO implementation.',bars(['c1','c2','c3','c4'],coeff));
    }
    case 'goodhart': {
      const truth=v.theta-sq(v.theta);
      return out(truth,[['Proxy score',v.theta,''],['True utility giả định',truth,''],['θ tối ưu true utility',.5,'']],
        [['Hai hàm được định nghĩa',`proxy(θ)=θ; utility(θ)=θ−θ²`],['Tối ưu utility',`d utility/dθ=1−2θ=0 tại θ=0.5`],['Đọc điểm đang chọn',`utility(${f(v.theta)})=${f(truth)}`]],
        'Đây là counterexample đại số: tăng proxy có thể giảm mục tiêu thật. Nó không ước lượng reward hacking của một model cụ thể.',bars(['Proxy','True utility'],[v.theta,truth]));
    }
    case 'dpo': {
      const gap=v.policy-v.reference,z=v.beta*gap,L=softplus(-z),grad=-v.beta*sigmoid(-z);
      return out(L,[['Reference-relative margin',gap,''],['Preference probability',sigmoid(z),''],['DPO loss',L,''],['∂L/∂margin',grad,'']],
        [['Tách reference',`m=policy_gap−reference_gap=${f(gap)}`],['Scale margin',`z=βm=${f(z)}`],['Logistic loss',`−log σ(z)=softplus(−z)=${f(L)}; ∂L/∂m=${f(grad)}`]],
        'Các gaps là sequence log-probability differences của chosen/rejected. Đây là loss một pair, không đồng nghĩa training sẽ tăng riêng chosen likelihood.',bars(['Loss','|gradient margin|'],[L,Math.abs(grad)]));
    }
    case 'ipo': {
      const target=1/(2*v.beta),res=v.gap-target,L=sq(res);
      return out(L,[['Target margin',target,''],['Margin hiện tại',v.gap,''],['Squared loss',L,''],['∂L/∂margin',2*res,'']],
        [['Target với convention đã chọn',`m*=1/(2β)=${f(target)}`],['Residual',`m−m*=${f(res)}`],['Loss',`(m−m*)²=${f(L)}; gradient=2(m−m*)=${f(2*res)}`]],
        'Vượt target margin làm gradient đổi dấu. Phải dùng cùng sequence reduction và β convention khi đối chiếu implementation.',bars(['m hiện tại','m target'],[v.gap,target]));
    }
    case 'simpo': {
      const z=v.beta*v.gap-v.margin,L=softplus(-z),grad=-v.beta*sigmoid(-z);
      return out(L,[['Scaled margin sau offset',z,''],['SimPO loss',L,''],['∂L/∂mean-logprob gap',grad,'']],
        [['Length-normalized gap',`g=mean logπ(chosen)−mean logπ(rejected)=${f(v.gap)}`],['Trừ target margin',`z=βg−γ=${f(z)}`],['Logistic loss',`softplus(−z)=${f(L)}`]],
        'Không có reference term trong công thức này. Length normalization thay đổi score, chưa chứng minh hết length bias của dữ liệu hoặc evaluator.',bars(['Loss','|gradient gap|'],[L,Math.abs(grad)]));
    }
    case 'kto': {
      const sign=+v.label,z=sign*v.beta*(v.ratio-v.z),u=sigmoid(z),L=1-u;
      return out(L,[['Utility sigmoid',u,''],['Loss, class weight=1',L,''],['∂L/∂log-ratio',-sign*v.beta*u*(1-u),'']],
        [['Reference-relative log-ratio',`l=${f(v.ratio)}; KL anchor z_ref=${f(v.z)} (giữ cố định)`],['Đặt dấu label',`s=${sign}; sigmoid(sβ(l−z_ref))=${f(u)}`],['Loss',`1−utility=${f(L)}`]],
        'Một observation với anchor cố định chỉ minh họa utility. Full KTO còn gồm cách ước lượng KL anchor, weighting và dataset composition.',bars(['Utility','Loss'],[u,L]));
    }
    case 'bradley': {
      const a=v.a+v.offset,b=v.b+v.offset,p=sigmoid(a-b);
      return out(p,[['Score A',a,''],['Score B',b,''],['P(A được thích hơn B)',p,''],['Loss nếu A thắng',softplus(-(a-b)),'']],
        [['Cộng offset chung',`sA=${f(a)}, sB=${f(b)}`],['Lấy difference',`sA−sB=${f(a-b)}; offset triệt tiêu`],['Bradley–Terry',`P(A>B)=σ(sA−sB)=${f(p)}`]],
        'Pairwise labels xác định differences chứ không xác định absolute score origin. Offset invariance khác scale invariance.',bars(['P(A>B)','P(B>A)'],[p,1-p]));
    }
    case 'kl_gradient': {
      const p=v.p,t=v.teacher,forward=t*log(t/p)+(1-t)*log((1-t)/(1-p)),reverse=p*log(p/t)+(1-p)*log((1-p)/(1-t)),gf=p-t,gr=p*(1-p)*(log(p/(1-p))-log(t/(1-t)));
      return out(gf,[['Forward KL(T||S)',forward,'nats'],['Reverse KL(S||T)',reverse,'nats'],['Forward ∂KL/∂student logit',gf,''],['Reverse ∂KL/∂student logit',gr,'']],
        [['Student Bernoulli p=σ(z)',`dp/dz=p(1−p)=${f(p*(1-p))}`],['Forward direction',`d KL(T||S)/dz=p−t=${f(gf)}`],['Reverse direction',`p(1−p)[logit(p)−logit(t)]=${f(gr)}`]],
        'Cùng teacher/student nhưng đổi KL direction tạo objective và gradient khác. Đây là full-vocabulary hai-token calculation, không phải sampled surrogate.',bars(['Forward gradient','Reverse gradient'],[gf,gr]));
    }
    case 'masking': {
      const docs=['A','A','B','B'],q=+v.query,keys=[0,1,2,3].filter(i=>i<=q&&(v.attention==='global'||docs[i]===docs[q])),valid=v.boundary==='yes'?[1,2,3]:[1,3];
      return out(valid.length,[['Số next-token targets hợp lệ',valid.length,''],['Keys query được đọc',keys.join(', '),'positions'],['Target indices',valid.join(', '),'positions']],
        [['Hai documents packed',`positions 0,1 thuộc A; 2,3 thuộc B`],['Attention mask',`query ${q} đọc keys [${keys.join(', ')}]`],['Loss mask độc lập',`Targets [1,2,3] ${v.boundary==='yes'?'giữ boundary target 2':'bỏ boundary target 2'} → ${valid.length} labels`]],
        'Chỉ chỉnh attention mask không tự bỏ loss qua document boundary. Chỉ chỉnh loss mask cũng không ngăn cross-document context. Ví dụ giản lược không chèn EOS.',bars(['Targets giữ','Targets bỏ'],[valid.length,3-valid.length]));
    }
    case 'reduction': {
      const token=(v.na*v.loss+v.nb)/(v.na+v.nb),sequence=(v.loss+1)/2;
      return out(token,[['Token mean loss',token,''],['Mean của 2 sequence means',sequence,''],['Weight sequence A theo tokens',v.na/(v.na+v.nb),'']],
        [['Hai sequence means',`LA=${f(v.loss)}, LB=1; lengths=${v.na}, ${v.nb}`],['Token reduction',`(nA LA+nB LB)/(nA+nB)=${f(token)}`],['Sequence reduction',`(LA+LB)/2=${f(sequence)}`]],
        'Chỉ tính labels hợp lệ. Thay lengths khi giữ means làm token weighting thay đổi; accumulation/distributed reduction cần giữ đúng denominator.',bars(['Token mean','Sequence mean'],[token,sequence]));
    }
    case 'mixture': {
      const q=v.share,share=q*1000/(q*1000+(1-q)*100);
      return out(share,[['Example share nguồn A',q,''],['Token share nguồn A',share,''],['Tokens A trong budget',share*v.budget,'kỳ vọng'],['Tokens B trong budget',(1-share)*v.budget,'kỳ vọng']],
        [['Một draw chọn nguồn',`P(source A)=${f(q)}; lengths A=1000, B=100`],['Tỷ lệ token dài hạn',`q×1000/[q×1000+(1−q)×100]=${f(share)}`],['Phân bổ budget token',`${v.budget}×share=${f(v.budget*share)} tokens cho A (kỳ vọng)`]],
        'Tỷ lệ dài hạn theo renewal averaging, không phải số token nguyên của một draw hữu hạn. Packing, truncation và loss masking có thể đổi effective mixture.',bars(['Token A','Token B'],[share,1-share]));
    }
    case 'retention': {
      const theta=2*v.alpha,old=.5*sq(theta),fresh=.5*sq(theta-2);
      return out(old,[['θ tối ưu mixture',theta,''],['Old-task loss',old,''],['New-task loss',fresh,''],['Mixed loss',(1-v.alpha)*old+v.alpha*fresh,'']],
        [['Hai mục tiêu',`Lold=½θ²; Lnew=½(θ−2)²`],['Tối ưu weighted loss',`d[(1−α)Lold+αLnew]/dθ=θ−2α; θ*=2α=${f(theta)}`],['Đo retention',`Lold(θ*)=${f(old)}; Lnew(θ*)=${f(fresh)}`]],
        'Mixture trade-off có thể được nhìn bằng hai quadratics. Đây không dự báo tỷ lệ replay tối ưu cho một LLM.',bars(['Old loss','New loss'],[old,fresh]));
    }
    case 'coverage': {
      return out(-v.policy,[['Policy mass ở action chưa thấy',v.policy,''],['Value nếu r(B)=+1',v.policy,''],['Value nếu r(B)=−1',-v.policy,'']],
        [['Data chỉ có A',`r(A)=0; không có observation nào về B`],['Hai worlds cùng khớp data',`World +: r(B)=+1; World −: r(B)=−1`],['Value khác nhau',`V+=Pπ(B); V−=−Pπ(B)=${f(-v.policy)}`]],
        'Không thể chọn world đúng từ data đã cho. Đổi optimizer, model capacity hoặc số epoch không tự tạo evidence về B.',bars(['World +','World −'],[v.policy,-v.policy]));
    }
    case 'cql': {
      const Q=[1,v.q,0],p=softmax(Q),beta=[v.frequency,1-v.frequency,0],m=Math.max(...Q),lse=m+log(sum(Q.map(x=>exp(x-m)))),pen=lse-sum(Q.map((q,i)=>q*beta[i])),grad=p.map((x,i)=>v.alpha*(x-beta[i]));
      return out(grad[1],[['Conservative penalty C',pen,''],['α C',v.alpha*pen,''],['∂(αC)/∂Q₁',grad[1],''],['Σ score gradients',sum(grad),'']],
        [['Boltzmann scores',`Q=[${Q.map(f).join(', ')}]; p=[${p.map(f).join(', ')}]`],['Penalty',`C=logΣ exp Q−E_βQ=${f(pen)}`],['Gradient',`α(p−β)=[${grad.map(f).join(', ')}]; descent trừ gradient`]],
        'Đây chỉ là finite-action conservative term, chưa có Bellman loss hoặc actor. Gradient dương làm score giảm dưới gradient descent.',bars(['grad Q0','grad Q1','grad Q2'],grad));
    }
    case 'expectile': {
      const a=v.tau*v.p,b=(1-v.tau)*(1-v.p),value=a*v.m/(a+b),mean=v.p*v.m,quant=v.tau<=1-v.p?0:v.m;
      return out(value,[['Expectile',value,''],['Mean',mean,''],['Left quantile tại τ',quant,''],['Max support',v.m,'']],
        [['Hai điểm',`P(X=M)=${f(v.p)}; M=${f(v.m)}; P(X=0)=${f(1-v.p)}`],['First-order balance',`τ p(M−e)=(1−τ)(1−p)e`],['Giải e',`e=τpM/[τp+(1−τ)(1−p)]=${f(value)}`]],
        'Expectile cân bằng squared residuals bất đối xứng; quantile cân bằng xác suất. τ lớn không làm estimator miễn nhiễm với outliers.',bars(['Mean','Expectile','Quantile'],[mean,value,quant]));
    }
    case 'stability': {
      const a=1-v.eta,b=v.eta*v.coupling,n=+v.n,x=n===0?0:n*a**(n-1)*b,y=a**n,norm=Math.hypot(x,y),rho=Math.abs(a);
      return out(norm,[['Spectral radius ρ(M)',rho,''],['δₙ component 1',x,''],['δₙ component 2',y,''],['||δₙ||₂',norm,'']],
        [['Upper-triangular matrix',`M=[[${f(a)},${f(b)}],[0,${f(a)}]]; δ0=(0,1)`],['Power identity',`δn=(n a^(n−1)b,a^n)=(${f(x)},${f(y)})`],['Asymptotic và transient',`ρ=|a|=${f(rho)}; norm tại n=${n} là ${f(norm)}`]],
        'Nonnormal coupling có thể làm norm tăng tạm thời dù ρ<1. Đây là fixed linear system, không phải theorem cho toàn quá trình neural training.',bars(['||δ0||','||δn||'],[1,norm]));
    }
    case 'resampling': {
      const p=v.weight/(v.weight+1),mean=2*p-1,correct=p*(.5/p)+(1-p)*(.5/(1-p))*(-1);
      return out(mean,[['P_weighted(+1)',p,''],['Mean dưới weighted law',mean,''],['Mean gốc',0,''],['Mean sau exact IS correction',correct,'']],
        [['Law ban đầu',`P(+1)=P(−1)=1/2; cùng một action có outcome ngẫu nhiên`],['Resample theo realized outcome',`w(+1)=${v.weight}, w(−1)=1 → P_new(+1)=${f(p)}`],['Reward law đã đổi',`E_new[r]=2P_new(+1)−1=${f(mean)}; exact importance correction trả về 0`]],
        'Resampling theo realized reward có thể đổi conditional outcome law, không chỉ đổi policy weights. Mẫu được chọn nhiều hơn không trở thành evidence độc lập mới.',bars(['Mean gốc','Mean resampled','IS corrected'],[0,mean,correct]));
    }
    case 'model_bias': {
      const truthB=10*v.truth,predB=10*v.model,error=v.mode==='oracle'?Math.abs(v.model-v.truth):v.proxy,penB=predB-10*error,chooseB=penB>6,value=chooseB?truthB:6;
      return out(value,[['Action được chọn',chooseB?'B':'A',''],['True value action được chọn',value,''],['Model value B',predB,''],['Penalized model value B',penB,'']],
        [['Model và world cho trước',`A có value 6; B: model=${f(predB)}, true=${f(truthB)}`],['Penalty',`10×${v.mode==='oracle'?'|p_model−p_true|':'proxy đã nhập'}=${f(10*error)}`],['Chọn argmax surrogate',`max(6,${f(penB)}) → ${chooseB?'B':'A'}; đánh giá trong world thật=${f(value)}`]],
        'Proxy nhỏ có thể bỏ sót sai model. “Oracle” dùng true error do bài cung cấp, không phải uncertainty mà ensemble tự biết.',bars(['A true/model','B true','B model','B penalized'],[6,truthB,predB,penB]));
    }
    case 'return_conditioning': {
      const p=v.success,baseline=.25+.5*p,opt=Math.max(.5,p);
      return out(p,[['E[r|chọn action theo G=1 data]',p,''],['Behavior expected reward',baseline,''],['Optimal action expected reward',opt,''],['P(lottery | observed G=1)',1,'']],
        [['Hai actions',`Safe luôn trả 0.5; lottery trả 1 với p=${f(p)}, ngược lại 0; behavior chọn mỗi action 1/2`],['Lọc observed return G=1',`Chỉ lottery có thể tạo sample G=1 → conditional action là lottery`],['Triển khai lại lottery',`Outcome được draw lại: expected reward=p=${f(p)}`]],
        'Điều kiện hóa trên outcome may mắn không là causal intervention tạo outcome đó. Return-conditioned imitation có thể chọn action kém hơn safe.',bars(['Condition G=1','Behavior','Optimal'],[p,baseline,opt]));
    }
    case 'rtg': {
      const g=v.budget/v.scale,next=(v.budget-1)/v.scale,wrong=g-1;
      return out(next,[['Normalized desired RTG',g,''],['Normalized RTG sau reward 1',next,''],['Sai nếu trừ raw 1',wrong,'']],
        [['Cùng units',`g=G/scale=${f(g)}`],['Trừ reward ở raw units',`G_next=G−r=${f(v.budget-1)}`],['Normalize lại',`g_next=(G−1)/scale=${f(next)}; tương đương g−1/scale`]],
        'Chọn desired return cao không bảo đảm achievable return. Ví dụ chỉ kiểm tra update units, không train một Decision Transformer.',bars(['g hiện tại','g_next đúng','g_next sai'],[g,next,wrong]));
    }
    case 'evidence': {
      const lb=v.delta-1.645*v.se,ok=lb>-v.margin;
      return out(lb,[['Estimated Δ',v.delta,''],['One-sided lower bound',lb,''],['Non-inferiority threshold',-v.margin,''],['Criterion LB > −margin',ok?'Đạt trong ví dụ':'Chưa đạt','']],
        [['Định nghĩa contrast',`Δ=new−baseline; SE=${f(v.se)} theo known-Normal toy`],['Lower confidence bound',`LB=Δ̂−1.645 SE=${f(lb)}`],['So margin đã chọn trước',`${f(lb)} ${ok?'>':'≤'} ${f(-v.margin)}`]],
        '“Không thấy khác biệt” không đồng nghĩa non-inferiority. Margin và protocol phải chốt trước; ví dụ không xử lý checkpoint selection hoặc multiple comparisons.',bars(['Δ estimate','Lower bound','−margin'],[v.delta,lb,-v.margin]));
    }
    case 'cost': {
      const c=v.workers,time=20/c+v.overhead*(c-1)+2;
      return out(time,[['Wall time',time,'đơn vị giả định'],['Speedup so 1 worker',22/time,''],['Allocated worker-time',c*time,''],['Communication term',v.overhead*(c-1),'']],
        [['Parallelizable work',`20/c=${f(20/c)}`],['Overheads',`h(c−1)+2=${f(v.overhead*(c-1)+2)}`],['Cộng latency',`T=${f(time)}; speedup=22/T=${f(22/time)}`]],
        'Thêm workers có thể tăng wall time nếu overhead lớn. Hàm chi phí được định nghĩa để học cách accounting; không là benchmark phần cứng.',bars(['1 worker time','Selected time'],[22,time]));
    }
    case 'risk': {
      const x=v.mix,reward=1+2*x,cost=.5*x,utility=reward-v.penalty*cost,maxX=Math.min(1,2*v.budget);
      return out(cost,[['Expected reward',reward,''],['Expected cost',cost,''],['Lagrangian utility',utility,''],['Feasible theo budget',cost<=v.budget?'Có':'Không','']],
        [['Episode-start mixture',`Chọn risky policy với probability x=${f(x)}; safe: (r,c)=(1,0), risky: (3,0.5)`],['Expectation tuyến tính',`E[r]=1+2x=${f(reward)}; E[c]=0.5x=${f(cost)}`],['Constraint khác penalty',`E[c]≤d yêu cầu x≤${f(maxX)}; reward−ηcost=${f(utility)}`]],
        'Expected-cost constraint khác chance constraint và tail risk. Một penalty cố định không tự bảo đảm đáp ứng budget.',bars(['Expected cost','Budget'],[cost,v.budget]));
    }
    case 'average_reward': {
      const total=v.forward+v.back,d1=v.forward/total,gain=3*d1,bias=3/total;
      return out(gain,[['Stationary mass state 1',d1,''],['Average reward gain',gain,'reward/step'],['Bias h1−h0',bias,'']],
        [['Hai states có rewards 0 và 3',`P(0→1)=${f(v.forward)}, P(1→0)=${f(v.back)}`],['Stationary flow',`d0 p01=d1 p10 → d1=p01/(p01+p10)=${f(d1)}`],['Gain và Poisson equation',`g=3d1=${f(gain)}; h1−h0=3/(p01+p10)=${f(bias)}`]],
        'Equal step durations và irreducible chain được giả định. Gain không phải discounted return với γ thay tùy ý.',bars(['Stationary state 0','Stationary state 1'],[1-d1,d1]));
    }
    case 'diffusion': {
      const tokens=['Mô','hình','học','từ','dữ','liệu','có','kiểm'],order=v.mode==='ar'?[0,1,2,3,4,5,6,7]:[3,0,6,1,7,2,5,4],visible=new Set(order.slice(0,v.step));
      return out(+v.step,[['Số positions đã lộ',+v.step,'/ 8'],['Canvas',tokens.map((t,i)=>visible.has(i)?t:'[MASK]').join(' '),''],['Thứ tự positions',order.join(' → '),'']],
        [['Chọn reveal schedule',v.mode==='ar'?'Autoregressive: lộ từ trái sang phải.':'Masked canvas: lộ các positions theo lịch cố định đã cho.'],['Lấy t positions đầu lịch',`t=${v.step}; visible={${[...visible].join(', ')}}`],['Đọc canvas',tokens.map((t,i)=>visible.has(i)?t:'[MASK]').join(' ')]],
        'Đây chỉ là animation thủ công của reveal order, không có denoising model, remasking hay quality estimate. Số lượt reveal không chứng minh speedup thực.',bars(['Visible','Masked'],[+v.step,8-v.step]));
    }
    case 'calibration': {
      const p=v.confidence,q=v.accuracy,brier=q*sq(1-p)+(1-q)*sq(p);
      return out(brier,[['Expected Brier score',brier,''],['Calibration gap |p−q|',Math.abs(p-q),''],['Irreducible q(1−q)',q*(1-q),'']],
        [['Repeated binary forecast',`Luôn dự đoán probability p=${f(p)}; population event frequency q=${f(q)}`],['Expected squared error',`q(1−p)²+(1−q)p²=${f(brier)}`],['Decomposition',`Brier=(p−q)²+q(1−q)=${f(sq(p-q))}+${f(q*(1-q))}`]],
        'Tự tin không đồng nghĩa đúng. Các frequencies là giả định population để học calibration, chưa đo năng lực hay calibration của bạn.',bars(['Calibration squared error','Irreducible noise'],[sq(p-q),q*(1-q)]));
    }
    case 'bestofn': {
      const c=v.coverage,p=v.success,k=+v.k,single=c*p,pass=c*(1-(1-p)**k);
      return out(pass,[['Pass@1',single,''],['Pass@k',pass,''],['Ceiling của toy',c,''],['k',k,'']],
        [['Hai loại prompts',`${f(c)} thuộc nhóm có thể giải; phần còn lại xác suất thành công 0`],['Conditional IID attempts',`P(ít nhất một success | solvable)=1−(1−p)^k=${f(1-(1-p)**k)}`],['Average trên prompts',`pass@k=c[1−(1−p)^k]=${f(pass)}`]],
        'Coverage ceiling được đặt vào mô hình này. Correlated samples, verifier errors, search hoặc learning thay đổi có thể phá assumptions; đây không là ceiling phổ quát của RLVR.',bars(['Pass@1','Pass@k','Toy ceiling'],[single,pass,c]));
    }
    case 'speculation': {
      const p=[v.p,1-v.p],q=[v.q,1-v.q],mass=p.map((x,i)=>Math.min(x,q[i])),accept=sum(mass),rej=1-accept,res=rej>1e-12?p.map((x,i)=>(x-mass[i])/rej):null,recon=p.map((_,i)=>mass[i]+(res?rej*res[i]:0));
      return out(accept,[['Acceptance probability',accept,''],['Residual P(A) nếu reject',res?res[0]:'Không có rejection',''],['Output P(A)',recon[0],''],['Target P(A)',p[0],'']],
        [['Accept mỗi draft token',`a_i=min(1,p_i/q_i); accepted mass_i=min(p_i,q_i)=[${mass.map(f).join(', ')}]`],['Tổng accepted mass',`Σ min(p_i,q_i)=1−TV(p,q)=${f(accept)}`],['Correction law',res?`residual ∝ max(p−q,0); output=min(p,q)+(1−accept)residual=[${recon.map(f).join(', ')}]`:'p=q nên accept=1; không cần residual distribution.']],
        'Ví dụ một token với probabilities exact. Speculative decoding cả block còn cần cache/position contracts; acceptance không tự là wall-time speedup.',bars(['Output A','Target A','Acceptance'],[recon[0],p[0],accept]));
    }
    case 'search': {
      const A=v.root*v.a,B=(1-v.root)*v.b,global=Math.max(A,B),greedy=v.root>=.5?A:B;
      return out(global,[['Best joint path probability',global,''],['Greedy path probability',greedy,''],['Path AA probability',A,''],['Path BB probability',B,'']],
        [['Root distribution',`P(A)=${f(v.root)}, P(B)=${f(1-v.root)}`],['Best continuations',`P(A|A)=${f(v.a)}; P(B|B)=${f(v.b)}; cả hai ≥0.5`],['Joint path scores',`P(AA)=${f(A)}; P(BB)=${f(B)}; global max=${f(global)}`]],
        'Greedy chọn token đầu tốt nhất có thể bỏ lỡ sequence xác suất cao nhất. Không EOS, length penalty hoặc task reward trong cây cố định hai bước này.',bars(['AA','BB','Greedy','Global'],[A,B,greedy,global]));
    }
    case 'kmeans': {
      const pts=[0,2,8,10],centers=[v.a,v.b],assign=pts.map(x=>sq(x-centers[0])<=sq(x-centers[1])?0:1),next=centers.map((c,k)=>{const xs=pts.filter((_,i)=>assign[i]===k);return xs.length?sum(xs)/xs.length:c;}),before=sum(pts.map((x,i)=>sq(x-centers[assign[i]]))),after=sum(pts.map((x,i)=>sq(x-next[assign[i]])));
      return out(after,[['SSE trước M-step',before,''],['SSE sau M-step',after,''],['Centroids mới',next.map(f).join(', '),''],['Assignments points 0,2,8,10',assign.join(', '),'']],
        [['Assignment step',`Gán nearest center; tie chọn center 0: [${assign.join(', ')}]`],['Centroid update',`Lấy mean từng cluster; cluster rỗng giữ center cũ → [${next.map(f).join(', ')}]`],['SSE với assignments vừa chọn',`Σ(x−new_center_assignment)²=${f(after)}`]],
        'Một Lloyd iteration không bảo đảm global optimum. Chỉnh initialization để thấy partition và empty clusters thay đổi.',bars(['SSE trước','SSE sau'],[before,after]));
    }
    case 'em': {
      const d1=exp(-.5*sq(v.x+1)),d2=exp(-.5*sq(v.x-1)),r=v.weight*d1/(v.weight*d1+(1-v.weight)*d2);
      return out(r,[['Responsibility component −1',r,''],['Responsibility component +1',1-r,'']],
        [['Hai components cố định',`μ1=−1, μ2=+1, variance=1, prior weight1=${f(v.weight)}`],['Unnormalized posterior',`wφ1 ∝ ${f(v.weight*d1)}; (1−w)φ2 ∝ ${f((1-v.weight)*d2)}`],['E-step',`r1=wφ1/[wφ1+(1−w)φ2]=${f(r)}`]],
        'Responsibility là soft assignment. Đây chỉ E-step cho một observation; chưa có M-step hoặc likelihood trajectory.',bars(['Component −1','Component +1'],[r,1-r]));
    }
    case 'hmm': {
      const em=[v.emit0,v.emit1],paths=[];
      for(let i=0;i<2;i++) for(let j=0;j<2;j++) paths.push({label:''+i+j,value:.5*em[i]*(i===j?v.stay:1-v.stay)*(1-em[j])});
      const likelihood=sum(paths.map(x=>x.value)),post=(paths[1].value+paths[3].value)/likelihood,best=paths.reduce((a,b)=>b.value>a.value?b:a);
      return out(post,[['P(state cuối=1|A,B)',post,''],['P(observations A,B)',likelihood,''],['Joint MAP state path',best.label,'']],
        [['Factorize bốn hidden paths',`P(si,sj,A,B)=0.5×P(A|si)×P(sj|si)×P(B|sj)`],['Marginalize',`P(A,B)=Σ_path joint=${f(likelihood)}`],['Normalize hoặc maximize',`posterior cuối=1 là ${f(post)}; Viterbi path=${best.label}`]],
        'Forward marginalization cộng paths, Viterbi chọn một path. Posterior mode từng position không nhất thiết ghép thành joint MAP path.',paths);
    }
    case 'bpe': {
      let words=[{tokens:['a','b','a','b'],count:2},{tokens:['a','b','a'],count:1},{tokens:['b','a','b'],count:1}],trace=[];
      for(let n=0;n<v.merges;n++) {
        const counts=new Map();
        for(const w of words) for(let i=0;i<w.tokens.length-1;i++){const k=JSON.stringify(w.tokens.slice(i,i+2));counts.set(k,(counts.get(k)||0)+w.count);}
        const ranked=[...counts].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0)); if(!ranked.length)break;
        const [pairKey,count]=ranked[0],pair=JSON.parse(pairKey);trace.push([`Merge ${n+1}`,`${pair.join(' + ')} → ${pair.join('')}; weighted adjacent count=${count}`]);
        words=words.map(w=>{const ts=[];for(let i=0;i<w.tokens.length;i++){if(i+1<w.tokens.length&&w.tokens[i]===pair[0]&&w.tokens[i+1]===pair[1]){ts.push(pair.join(''));i++;}else ts.push(w.tokens[i]);}return {...w,tokens:ts};});
      }
      const total=sum(words.map(w=>w.count*w.tokens.length));
      return out(total,[['Weighted token count',total,''],['Merge operations đã làm',trace.length,''],['Corpus sau merges',words.map(w=>w.tokens.join(' | ')+' (×'+w.count+')').join('; '),'']],
        [['Corpus và initial symbols',`abab×2, aba×1, bab×1; tổng 14 character tokens`],...trace,['Đếm cuối',`Σ frequency(word)×tokens(word)=${total}`]],
        'Tie-break lexicographic và merge non-overlapping từ trái sang phải. Không có end-of-word marker, byte fallback hoặc regex pretokenization của tokenizer thật.',bars(['Ban đầu','Sau merges'],[14,total]));
    }
    case 'unicode': {
      const raw={composed:'é',decomposed:'e\u0301',emoji:'👩‍💻'}[v.text],txt=v.norm==='none'?raw:raw.normalize(v.norm),bytes=new TextEncoder().encode(txt).length,cps=Array.from(txt);
      return out(bytes,[['UTF-8 bytes',bytes,''],['Unicode code points',cps.length,''],['UTF-16 code units',txt.length,''],['Text sau normalization',txt,'']],
        [['Chọn chuỗi',`Input code points: ${Array.from(raw).map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' ')}`],['Normalization',`${v.norm}: ${cps.map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' ')}`],['Encode UTF-8',`TextEncoder byte count=${bytes}`]],
        'Bytes, code points, graphemes và tokenizer tokens là các đơn vị khác nhau. Chuỗi nhìn giống nhau có thể có representation khác trước normalization.',bars(['Bytes','Code points','UTF-16 units'],[bytes,cps.length,txt.length]));
    }
    case 'density': {
      const hx=.5*log(2*Math.PI*Math.E*sq(v.sigma)),hy=hx+log(v.scale),kl=.5*(sq(v.sigma)-1-log(sq(v.sigma)));
      return out(hy,[['h(X)',hx,'nats'],['h(cX)',hy,'nats'],['KL với N(0,1)',kl,'nats']],
        [['Gaussian differential entropy',`h(X)=½ ln(2πeσ²)=${f(hx)}`],['Change of variables',`h(cX)=h(X)+ln|c|=${f(hy)}`],['KL dưới cùng bijection',`KL(N(0,σ²)||N(0,1))=${f(kl)}; scale cả hai laws giữ KL`]],
        'Differential entropy phụ thuộc đơn vị và có thể âm. Density tại một điểm không phải probability của điểm đó.',bars(['h(X)','h(cX)'],[hx,hy]));
    }
    case 'policy_gradient': {
      const p=v.p,b=v.baseline,term1=p*(1-b)*(1-p),term0=(1-p)*(-b)*(-p),full=term1+term0,selected=v.mask==='all'?full:term1;
      return out(selected,[['Full expected gradient',full,''],['Gradient sau mask',selected,''],['True dE[r]/dz',p*(1-p),'']],
        [['Score function',`Action 1: ∂logπ/∂z=1−p; action 0: −p; rewards 1 và 0`],['Hai contributions',`p(1−b)(1−p)=${f(term1)}; (1−p)(−b)(−p)=${f(term0)}`],['Mask contract',v.mask==='all'?`Cộng hai terms: baseline triệt tiêu → ${f(full)}`:`Chỉ giữ action 1, không renormalize → ${f(selected)}; cancellation không còn`]],
        'Baseline độc lập action không đổi full expected score gradient. Outcome filtering có thể phá identity; hướng đang hiển thị là ascent direction.',bars(['Action 1 term','Action 0 term','Selected sum'],[term1,term0,selected]));
    }
    case 'shaping': {
      const r0=1+.9*v.middle-v.start,r1=2+.9*v.terminal-v.middle,G=r0+.9*r1;
      return out(G,[['Shaped r₀',r0,''],['Shaped r₁',r1,''],['Shaped G₀',G,''],['Original G₀',2.8,'']],
        [['Potential-based shaping',`F(s,s′)=γΦ(s′)−Φ(s)`],['Hai shaped rewards',`r0′=${f(r0)}; r1′=${f(r1)}`],['Telescoping',`G′=G−Φ(s0)+γ²Φ(sT)=2.8−${f(v.start)}+0.81×${f(v.terminal)}=${f(G)}`]],
        'Terminal potential không triệt tiêu nếu bạn giữ khác 0 trong finite episode. Policy-invariance claims cần điều kiện boundary và discount đúng.',bars(['Original return','Shaped return'],[2.8,G]));
    }
    case 'doubleq': {
      const idx=v.gap>=0?0:1,target=[v.a,v.b],double=.9*target[idx],vanilla=.9*Math.max(...target);
      return out(double,[['Online argmax action',idx,''],['Double-Q target, r=0',double,''],['Vanilla max target',vanilla,'']],
        [['Online values',`Q_online=[${f(v.gap)},0]; tie chọn action 0 → argmax=${idx}`],['Target values',`Q_target=[${f(v.a)},${f(v.b)}]`],['Select khác evaluate',`Double target=0.9×Q_target[argmax online]=${f(double)}; vanilla=${f(vanilla)}`]],
        'Tách selection và evaluation không bảo đảm ít bias hơn cho mọi cấu hình số. Đây chỉ là một target calculation, chưa train DQN.',bars(['Double target','Vanilla target'],[double,vanilla]));
    }
    case 'interaction': {
      const ab=70+v.interaction,diff=ab-50-60+40;
      return out(diff,[['Baseline',40,'score giả định'],['A only',50,'score giả định'],['B only',60,'score giả định'],['A+B',ab,'score giả định'],['Interaction contrast',diff,'score points']],
        [['Factorial 2×2',`base=40, A=50, B=60, AB=70+δ=${f(ab)}`],['Hiệu ứng A theo B',`Không B: 50−40=10; có B: AB−60=${f(ab-60)}`],['Difference of differences',`AB−A−B+base=${f(diff)}`]],
        'Một combined result không tách được contribution và interaction. Scores giả định cùng protocol; chưa có uncertainty hoặc causal mechanism claim.',bars(['Base','A','B','A+B'],[40,50,60,ab]));
    }
    case 'numerics': {
      const logits=[v.shift,v.shift+v.d,v.shift-1],ps=softmax(logits),es=logits.map(exp),naive=es[1]/sum(es),m=Math.max(...logits),lse=m+log(sum(logits.map(x=>exp(x-m))));
      return out(ps[1],[['Stable P(B)',ps[1],''],['Naive P(B)',Number.isFinite(naive)?naive:'NaN do overflow',''],['Stable logsumexp',lse,'']],
        [['Logits trước khi exp',logits.map(f).join(', ')],['Softmax trực tiếp',Number.isFinite(naive)?`exp(zB)/Σexp(z)=${f(naive)}`:'Một hoặc nhiều exp(z) thành Infinity; Infinity/Infinity không xác định.'],['Trừ max',`exp(zi−max)≤1; stable P(B)=${f(ps[1])}; common shift triệt tiêu`]],
        'Ổn định số giữ được probability law dự định; nó không làm model chính xác hơn về mặt task. Finite precision khác vẫn cần dtype-specific handling.',bars(['Stable A','Stable B','Stable C'],ps));
    }
    default: throw new Error('Unknown course interaction model: '+key);
  }
}
function courseLabNumber(x) {
  if(typeof x !== 'number') return String(x);
  if(!Number.isFinite(x)) return 'Không xác định';
  if(Math.abs(x)<1e-10) x=0;
  return new Intl.NumberFormat('vi-VN',{maximumFractionDigits:5}).format(x);
}

const COURSE_LAB_STATE = new Map();
function courseLabEscape(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function courseLabHTML(block) {
  const spec=COURSE_LABS_V5.models[block.model];
  if(!spec) throw new Error('Missing interaction spec: '+block.model);
  const e=courseLabEscape;
  return `<section class="clab" data-clab="${e(block.id)}" data-model="${e(block.model)}" aria-labelledby="${e(block.id)}-title">
    <p class="clab-kicker">Tự khám phá · dự đoán → điều chỉnh → giải thích</p>
    <h3 id="${e(block.id)}-title">${e(spec.title)}</h3><p class="clab-lens">${e(block.lens)}</p>
    <div class="clab-mount"></div>
    <details class="clab-scope"><summary>Giả định và phạm vi của ví dụ</summary><p>${e(spec.assumptions)}</p><p>${e(spec.limit)}</p><p>Mọi kết quả được tính từ mô hình minh họa ngay trên máy bạn. Thao tác ở đây không thay đổi điểm quiz hoặc tiến độ hoàn thành.</p></details>
  </section>`;
}
function courseLabChart(items) {
  if(!items.length) return '';
  const e=courseLabEscape,lo=Math.min(0,...items.map(x=>x.value)),hi=Math.max(0,...items.map(x=>x.value)),span=hi-lo||1,zero=-lo/span*100;
  return `<div class="clab-chart" role="group" aria-label="So sánh các đại lượng cùng đơn vị">${items.map(item=>{
    const left=(Math.min(0,item.value)-lo)/span*100,width=Math.abs(item.value)/span*100;
    return `<div class="clab-bar-row"><span>${e(item.label)}</span><div class="clab-bar-track" aria-hidden="true"><i class="clab-zero" style="left:${zero}%"></i><i class="clab-bar ${item.value<0?'clab-negative':''}" style="left:${left}%;width:${width}%"></i></div><b>${e(courseLabNumber(item.value))}</b></div>`;
  }).join('')}</div>`;
}
function courseLabJumpHTML(lesson) {
  const labs=lesson.blocks.filter(b=>b.t==='conceptlab'),e=courseLabEscape;
  return `<nav class="clab-jump" aria-label="Tương tác trong bài"><strong>Thử để hiểu</strong>${labs.map(b=>`<button type="button" data-jump-lab="${e(b.id)}">${e(COURSE_LABS_V5.models[b.model].title)}</button>`).join('')}</nav>`;
}
function bindCourseLabs(root) {
  const e=courseLabEscape,f=courseLabNumber;
  root.querySelectorAll('[data-jump-lab]').forEach(button=>button.addEventListener('click',()=>{
    const section=document.getElementById(button.dataset.jumpLab+'-title');
    if(section){section.setAttribute('tabindex','-1');section.focus();section.scrollIntoView({block:'start'});}
  }));
  root.querySelectorAll('.clab[data-clab]').forEach(host=>{
    if(host.dataset.bound) return;
    host.dataset.bound='1';
    const id=host.dataset.clab,key=host.dataset.model,spec=COURSE_LABS_V5.models[key];
    const defaults=()=>Object.fromEntries(spec.controls.map(c=>[c.key,c.value]));
    if(!COURSE_LAB_STATE.has(id)) COURSE_LAB_STATE.set(id,{values:defaults(),revealed:false,steps:1,guess:'',feedback:'',pin:null});
    const state=COURSE_LAB_STATE.get(id),mount=host.querySelector('.clab-mount');
    mount.innerHTML=`<p class="clab-formula">${e(spec.formula)}</p><p class="clab-assumptions"><strong>Bối cảnh:</strong> ${e(spec.assumptions)}</p>
      <div class="clab-presets"><span>Thử nhanh:</span>${spec.presets.map((p,i)=>`<button type="button" data-preset="${i}">${e(p.label)}</button>`).join('')}<button type="button" data-action="reset">Đặt lại</button></div>
      <div class="clab-controls">${spec.controls.map(c=>{
        const cid=id+'-'+c.key;
        if(c.type==='select') return `<div class="clab-control"><label for="${e(cid)}">${e(c.label)}</label><select id="${e(cid)}" data-control="${e(c.key)}">${c.options.map(o=>`<option value="${e(o.value)}">${e(o.label)}</option>`).join('')}</select></div>`;
        return `<div class="clab-control"><label for="${e(cid)}">${e(c.label)} <output for="${e(cid)}" data-value="${e(c.key)}"></output></label><input id="${e(cid)}" data-control="${e(c.key)}" type="range" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
      }).join('')}</div>
      <form class="clab-predict"><label for="${e(id)}-guess">${e(spec.question)}</label><div><input id="${e(id)}-guess" type="text" inputmode="decimal" autocomplete="off" placeholder="Nhập một con số" aria-describedby="${e(id)}-hint"><button type="submit">Kiểm tra dự đoán</button></div><small id="${e(id)}-hint">Nhập số thập phân, ví dụ 0,25. Không cần đoán đúng mới xem được lời giải.</small></form>
      <p class="clab-feedback" role="status" aria-live="polite"></p>
      <div class="clab-actions"><button type="button" data-action="reveal">Xem kết quả & giải thích</button><button type="button" data-action="pin">Ghim cấu hình A</button><button type="button" data-action="hide">Ẩn kết quả để đoán lại</button></div>
      <p class="clab-pin-note"></p><div class="clab-results" hidden></div>`;
    const results=mount.querySelector('.clab-results'),guess=mount.querySelector('.clab-predict input'),feedback=mount.querySelector('.clab-feedback');
    function syncControls() {
      for(const c of spec.controls) {
        const input=mount.querySelector('[data-control="'+c.key+'"]'); input.value=String(state.values[c.key]);
        const value=mount.querySelector('[data-value="'+c.key+'"]'); if(value)value.textContent=f(state.values[c.key]);
      }
      guess.value=state.guess;
    }
    function updateResults() {
      const result=courseLabCompute(key,state.values);
      feedback.textContent=state.feedback;
      mount.querySelector('.clab-pin-note').textContent=state.pin?'Đã ghim A. Đổi một tham số để so kết quả; chọn “Đặt lại” để bỏ ghim.':'Gợi ý: ghim A, rồi chỉ đổi một tham số để thấy quan hệ nhân quả trong mô hình đã cho.';
      results.hidden=!state.revealed;
      if(!state.revealed) {results.innerHTML='';return;}
      const pinned=state.pin?courseLabCompute(key,state.pin):null;
      results.innerHTML=`<div class="clab-table-wrap"><table><caption>${pinned?'So sánh cấu hình A và cấu hình hiện tại':'Kết quả từ các tham số đã chọn'}</caption><thead><tr><th scope="col">Đại lượng</th>${pinned?'<th scope="col">A đã ghim</th>':''}<th scope="col">Hiện tại</th>${pinned?'<th scope="col">Thay đổi</th>':''}</tr></thead><tbody>${result.rows.map((r,i)=>{
        const a=pinned?.rows[i]?.[1],delta=typeof a==='number'&&typeof r[1]==='number'?f(r[1]-a):'—';
        return `<tr><th scope="row">${e(r[0])}${r[2]?` <small>(${e(r[2])})</small>`:''}</th>${pinned?`<td>${e(f(a))}</td>`:''}<td>${e(f(r[1]))}</td>${pinned?`<td>${e(delta)}</td>`:''}</tr>`;
      }).join('')}</tbody></table></div>${courseLabChart(result.chart)}
      <h4>Đi từng bước</h4><ol class="clab-steps">${result.steps.slice(0,state.steps).map(s=>`<li><strong>${e(s[0])}</strong><p>${e(s[1])}</p></li>`).join('')}</ol>
      <div class="clab-step-actions"><button type="button" data-step="next" ${state.steps>=result.steps.length?'disabled':''}>Bước tiếp (${Math.min(state.steps,result.steps.length)}/${result.steps.length})</button><button type="button" data-step="all" ${state.steps>=result.steps.length?'disabled':''}>Xem hết các bước</button></div>
      <p class="clab-explanation">${e(result.explanation)}</p><p class="clab-reflect">Trước khi đọc tiếp: giải thích bằng lời vì sao kết quả đổi khi bạn chỉnh một tham số, rồi thử trường hợp biên.</p>`;
      results.querySelector('[data-step="next"]').addEventListener('click',()=>{state.steps++;updateResults();const step=results.querySelector('.clab-steps li:last-child');step.setAttribute('tabindex','-1');step.focus();});
      results.querySelector('[data-step="all"]').addEventListener('click',()=>{state.steps=result.steps.length;updateResults();results.querySelector('h4').setAttribute('tabindex','-1');results.querySelector('h4').focus();});
    }
    function changed() {state.guess='';state.feedback='';guess.value='';syncControls();updateResults();}
    for(const c of spec.controls) {
      const input=mount.querySelector('[data-control="'+c.key+'"]');
      input.addEventListener(c.type==='range'?'input':'change',()=>{state.values[c.key]=c.type==='range'?Number(input.value):input.value;changed();});
    }
    mount.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>{state.values={...defaults(),...spec.presets[Number(button.dataset.preset)].values};state.steps=1;changed();}));
    guess.addEventListener('input',()=>{state.guess=guess.value;state.feedback='';feedback.textContent='';});
    mount.querySelector('form').addEventListener('submit',event=>{
      event.preventDefault(); const raw=guess.value.trim().replace(',','.');
      if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(Number(raw))){state.feedback='Nhập một con số hữu hạn, ví dụ 0,25; không thêm ký hiệu % hoặc đơn vị.';feedback.textContent=state.feedback;guess.focus();return;}
      const target=courseLabCompute(key,state.values).target,close=Math.abs(Number(raw)-target)<=Math.max(.005,Math.abs(target)*.01);
      state.revealed=true;state.steps=1;
      state.feedback=(close?'Dự đoán gần đúng. ':'Kết quả khác dự đoán của bạn. ')+`Giá trị là ${f(target)} (chấp nhận sai số làm tròn tối đa max(0,005; 1%)). Hãy mở từng bước để kiểm tra cách tính.`;
      updateResults();
    });
    mount.querySelector('[data-action="reveal"]').addEventListener('click',()=>{state.revealed=true;updateResults();});
    mount.querySelector('[data-action="hide"]').addEventListener('click',()=>{state.revealed=false;state.steps=1;state.guess='';state.feedback='';syncControls();updateResults();guess.focus();});
    mount.querySelector('[data-action="pin"]').addEventListener('click',()=>{state.pin={...state.values};state.feedback='Đã ghim cấu hình A để so sánh.';updateResults();});
    mount.querySelector('[data-action="reset"]').addEventListener('click',()=>{Object.assign(state,{values:defaults(),revealed:false,steps:1,guess:'',feedback:'',pin:null});syncControls();updateResults();});
    syncControls();updateResults();
  });
}
