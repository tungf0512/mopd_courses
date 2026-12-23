/* Finite teaching models. No network, training, user tracking or progress mutations. */
function courseLabCompute(key, v) {
  const log = Math.log, exp = Math.exp, sum = xs => xs.reduce((a,b) => a+b,0);
  const sq = x => x*x, clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  const xlogx = x => x === 0 ? 0 : x*log(x);
  const entropy = p => -xlogx(p)-xlogx(1-p);
  const sigmoid = x => x >= 0 ? 1/(1+exp(-x)) : exp(x)/(1+exp(x));
  const softplus = x => Math.max(x,0)+Math.log1p(exp(-Math.abs(x)));
  const softmax = xs => { const m=Math.max(...xs), es=xs.map(x=>exp(x-m)); return es.map(x=>x/sum(es)); };
  // Text helpers. `f` is for prose; `fm`, `fp`, `eq` and `vec` are only valid inside $...$.
  const f = courseLabNumber, fm = courseLabMath, tx = String.raw;
  const fp = x => fm(x).startsWith('-') ? '('+fm(x)+')' : fm(x);
  const eq = x => (courseLabExact(x) ? '=' : tx`\approx `)+fm(x);
  const vec = xs => '['+xs.map(fm).join(tx`;\ `)+']';
  const kl2 = (a,b) => tx`\mathrm{KL}(${a}\,\|\,${b})`;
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
      return out(js,[[tx`Hỗn hợp nói “có”, $M(\text{có})$`,a,''],[`$${kl2('P','M')}$`,left,'nat'],[`$${kl2('Q','M')}$`,right,'nat'],[tx`$\mathrm{JS}$`,js,'nat'],[tx`$\mathrm{JS}$ đổi sang bit`,js/log(2),'bit'],[tx`Cận trên $h(\lambda)$`,bound,'nat']],
        [['Trộn hai nguồn thành M',tx`$M(\text{có})=${fm(w)}\times ${fm(p)}+${fm(other)}\times ${fm(q)}${eq(a)}$`],
         ['Cộng hai khoảng cách tới M, có trọng số',tx`$\lambda\,${kl2('P','M')}+(1-\lambda)\,${kl2('Q','M')}\approx ${fm(w*left)}+${fm(other*right)}\approx ${fm(js)}$ nat`],
         ['Tính lại bằng entropy để đối chiếu',tx`Gọi $X$ là token, $B$ là nguồn. Lấy bất định của token trừ phần còn lại khi đã biết nguồn: $H(M)-H(X\mid B)\approx ${fm(entropy(a))}-${fm(within)}\approx ${fm(js)}$ nat. Hai cách ra cùng một số.`]],
        p===q ? 'Hai nguồn nói giống hệt nhau, nên nghe token xong bạn vẫn đoán nguồn như lúc chưa nghe.' :
        Math.abs(p-q)===1 ? tx`Mỗi nguồn chỉ nói đúng một từ, nên nghe token là biết ngay nguồn. JS chạm cận trên $h(\lambda)$, tức toàn bộ sự bất định ban đầu đã được xóa.` :
        'Hai nguồn đều có thể nói cùng một từ. Vì vậy nghe token xong bạn đoán tốt hơn, nhưng vẫn còn phân vân.',
        bars([tx`$\mathrm{JS}$`,tx`Cận trên $h(\lambda)$`],[js,bound]));
    }
    case 'information': {
      const h=entropy(v.p), ce=-v.p*log(v.q)-(1-v.p)*log(1-v.q), kl=ce-h;
      return out(kl,[['Entropy $H(p)$',h,'nat'],[tx`$\mathrm{CE}(p,q)$`,ce,'nat'],[`$${kl2('p','q')}$`,kl,'nat'],[tx`Perplexity $\exp(\mathrm{CE})$`,exp(ce),'']],
        [['Dữ liệu tự nó khó đoán tới đâu?',tx`$H(p)=-p\ln p-(1-p)\ln(1-p)${eq(h)}$. Dù mô hình giỏi đến mấy cũng không xuống dưới mức này.`],
         ['Chấm mô hình trên dữ liệu đó',tx`$\mathrm{CE}(p,q)=-p\ln q-(1-p)\ln(1-q)${eq(ce)}$. Xác suất đứng ngoài log là của dữ liệu, trong log là của mô hình.`],
         ['Phần chênh là do đoán sai',tx`$${kl2('p','q')}=\mathrm{CE}-H\approx ${fm(ce)}-${fm(h)}\approx ${fm(kl)}$`]],
        'Khi chỉnh $q$, entropy $H(p)$ đứng yên vì nó thuộc về dữ liệu. Thứ giảm được chỉ là KL, và nó về 0 đúng lúc $q=p$.',bars(['$H$',tx`$\mathrm{CE}$`,tx`$\mathrm{KL}$`],[h,ce,kl]));
    }
    case 'mutual_information': {
      const hc=entropy(v.match), mi=log(2)-hc;
      return out(mi,[['$H(X)=H(Y)$',log(2),'nat'],[tx`Bất định còn lại $H(Y\mid X)$`,hc,'nat'],['$I(X;Y)$',mi,'nat'],['KL giữa hai phân phối riêng',0,'nat']],
        [['Viết bảng xác suất của từng cặp',tx`$P(0,0)=P(1,1)=${fm(v.match/2)}$ và $P(0,1)=P(1,0)=${fm((1-v.match)/2)}$. Cộng theo hàng hay theo cột đều được $1/2$.`],
         ['Biết $X$ rồi, $Y$ còn khó đoán không?',tx`$H(Y\mid X)=H(m)${eq(hc)}$ nat, với $m=${fm(v.match)}$`],
         ['Lấy phần đã bớt đi',tx`$I(X;Y)=H(Y)-H(Y\mid X)\approx ${fm(log(2))}-${fm(hc)}\approx ${fm(mi)}$ nat`]],
        'Hai biến luôn trùng nhau hay luôn trái ngược đều cho $I$ lớn nhất, vì biết biến này là suy ra ngay biến kia. $I$ chỉ bằng 0 khi chúng trùng nhau đúng một nửa số lần.',bars(['$H(Y)$',tx`$H(Y\mid X)$`,'$I(X;Y)$'],[log(2),hc,mi]));
    }
    case 'softmax': {
      const logits=[0,v.d,-1].map(x=>x/v.temp), ps=softmax(logits), h=-sum(ps.map(xlogx));
      return out(ps[1],[['$p(A)$',ps[0],''],['$p(B)$',ps[1],''],['$p(C)$',ps[2],''],['Entropy',h,'nat']],
        [['Chia logit cho $T$',tx`$z=${vec([0,v.d,-1])}/${fm(v.temp)}\approx ${vec(logits)}$`],
         ['Trừ đi số lớn nhất rồi mới lấy mũ',tx`Số lớn nhất là $${fm(Math.max(...logits))}$. Trừ cùng một lượng cho cả ba logit không làm đổi xác suất, chỉ giúp phép mũ không bị tràn.`],
         ['Chia cho tổng',tx`$p(B)=\dfrac{e^{z_B-\max}}{\sum_i e^{z_i-\max}}${eq(ps[1])}$`]],
        'Kéo $T$ xuống thấp, token dẫn đầu chiếm gần hết xác suất. Kéo $T$ lên cao, ba token tiến về gần bằng nhau. Thứ hạng của chúng thì không bao giờ đổi.',bars(['A','B','C'],ps));
    }
    case 'bayes': {
      const tp=1000*v.prior*v.tpr, fp1=1000*(1-v.prior)*v.fpr, ppv=tp/(tp+fp1);
      return out(ppv,[['Đúng và được chấm đạt, trên 1.000 bài',tp,'kỳ vọng'],['Sai mà vẫn được chấm đạt, trên 1.000 bài',fp1,'kỳ vọng'],['Phần đúng thật trong nhóm được chấm đạt',ppv,'']],
        [['Đếm bài đúng được chấm đạt',tx`$1\,000\times ${fm(v.prior)}\times ${fm(v.tpr)}${eq(tp)}$`],
         ['Đếm bài sai lọt lưới',tx`$1\,000\times ${fm(1-v.prior)}\times ${fm(v.fpr)}${eq(fp1)}$`],
         ['Chỉ nhìn vào nhóm được chấm đạt',tx`$\dfrac{${fm(tp)}}{${fm(tp)}+${fm(fp1)}}${eq(ppv)}$`]],
        'Khi đáp án đúng còn hiếm, nhóm bài sai đông tới mức chỉ cần lọt một phần nhỏ cũng đủ lấn át. Bộ kiểm tra vẫn thế, nhưng chữ “đạt” của nó đáng tin ít hơn hẳn.',bars(['Đúng, đạt','Sai, vẫn đạt'],[tp,fp1]));
    }
    case 'mc': {
      const se=v.sigma/Math.sqrt(v.n), half=1.96*se;
      return out(se,[[tx`Sai số chuẩn $\mathrm{SE}$`,se,''],['Nửa độ rộng khoảng 95%',half,''],['Số mẫu độc lập',v.n,'']],
        [['Phương sai của trung bình mẫu',tx`$\dfrac{\sigma^2}{n}=\dfrac{${fm(sq(v.sigma))}}{${fm(v.n)}}${eq(sq(v.sigma)/v.n)}$`],
         ['Lấy căn để về cùng đơn vị với dữ liệu',tx`$\mathrm{SE}=\dfrac{\sigma}{\sqrt n}${eq(se)}$`],
         ['Dựng khoảng 95%',tx`$1{,}96\times\mathrm{SE}${eq(half)}$. Khoảng này trải đều về hai phía của trung bình mẫu.`]],
        tx`$n$ nằm trong căn, nên lấy gấp bốn số mẫu chỉ làm sai số giảm một nửa. Muốn chính xác gấp mười, bạn cần gấp một trăm lần dữ liệu.`,bars([tx`$\sigma$`,tx`$\mathrm{SE}$`,tx`$1{,}96\,\mathrm{SE}$`],[v.sigma,se,half]));
    }
    case 'importance': {
      const wA=v.p/v.q,wB=(1-v.p)/(1-v.q), ew2=v.q*sq(wA)+(1-v.q)*sq(wB), ess=100/ew2;
      return out(v.p,[['Trung bình khi chưa sửa',v.q,''],['Trung bình sau khi sửa',v.p,''],['Trọng số khi gặp A, $w(A)$',wA,''],['Cỡ mẫu hiệu dụng của 100 mẫu',ess,'ước tính']],
        [['Tính trọng số cho từng kết quả',tx`$w(A)=\dfrac{${fm(v.p)}}{${fm(v.q)}}${eq(wA)}$ và $w(B)=\dfrac{${fm(1-v.p)}}{${fm(1-v.q)}}${eq(wB)}$`],
         ['Lấy trung bình trên dữ liệu của $q$',tx`$q(A)\,w(A)\times 1+q(B)\,w(B)\times 0=p(A)=${fm(v.p)}$. Phần $q$ triệt tiêu, chỉ còn $p$.`],
         ['Xem trọng số dồn vào ít mẫu tới mức nào',tx`$\mathbb E_q[w^2]${eq(ew2)}$, nên 100 mẫu chỉ còn giá trị cỡ $100/\mathbb E_q[w^2]${eq(ess)}$ mẫu.`]],
        'Trung bình được sửa đúng hoàn toàn, dù $q$ lệch xa $p$. Cái giá nằm ở độ dao động: hai phân phối càng lệch, vài mẫu nặng ký càng quyết định cả kết quả.',bars(['Chưa sửa','Đã sửa'],[v.q,v.p]));
    }
    case 'prefix': {
      const wrong=v.rootB*v.leafP,right=v.rootP*v.leafP;
      return out(wrong,[['Chỉ sửa hành động cuối',wrong,''],['Sửa cả đường đi',right,''],[tx`Giá trị cần tìm $P_\pi(L,A)$`,right,'']],
        [['Dữ liệu vào nhánh L bao nhiêu lần?',tx`Policy cũ vào L với xác suất $b(L)=${fm(v.rootB)}$. Dữ liệu đã được ghi theo tỷ lệ này.`],
         ['Sửa trọng số của hành động cuối',tx`$b(L)\,\pi(A\mid L)=${fm(v.rootB)}\times ${fm(v.leafP)}${eq(wrong)}$. Phần $b(L)$ vẫn còn nguyên của policy cũ.`],
         ['Sửa luôn bước chọn nhánh',tx`$\pi(L)\,\pi(A\mid L)=${fm(v.rootP)}\times ${fm(v.leafP)}${eq(right)}$`]],
        tx`Tỷ số xác suất ở một token chỉ sửa được chính token đó. Hai kết quả chỉ trùng nhau khi $b(L)=\pi(L)$, tức hai policy đi tới chỗ này thường xuyên như nhau.`,bars(['Chỉ sửa bước cuối','Sửa cả đường'],[wrong,right]));
    }
    case 'projection': {
      const a=v.angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a),res=Math.abs(y);
      return out(res,[['Hình chiếu trên trục ngang',x,''],['Độ dài phần dư',res,''],['Độ dài vector ban đầu',1,'']],
        [['Viết vector theo hai trục',tx`$v=(\cos\theta,\ \sin\theta)\approx(${fm(x)};\ ${fm(y)})$`],
         ['Tách phần nằm trên trục và phần dư',tx`Hình chiếu là $(${fm(x)};\ 0)$, phần dư là $(0;\ ${fm(y)})$. Hai phần này vuông góc với nhau.`],
         ['Kiểm tra bằng Pythagoras',tx`$\cos^2\theta+\sin^2\theta\approx ${fm(sq(x))}+${fm(sq(y))}=${fm(sq(x)+sq(y))}$, đúng bằng bình phương độ dài ban đầu.`]],
        'Hình chiếu giữ lại phần mà trục ngang diễn tả được. Khi vector dựng đứng ở 90 độ, trục ngang không diễn tả được gì và phần dư chính là cả vector.',bars(['Hình chiếu','Phần dư'],[Math.abs(x),res]));
    }
    case 'lowrank': {
      const rank=+v.rank,ss=[4,v.middle,1],total=sum(ss.map(sq)),err=sum(ss.slice(rank).map(sq));
      return out(err,[['Bình phương sai số Frobenius',err,''],['Phần năng lượng giữ được',(total-err)/total,''],['Rank giữ lại',rank,'']],
        [['Xếp giá trị suy biến từ lớn tới nhỏ',tx`$\sigma=${vec(ss)}$`],
         ['Giữ phần đầu, bỏ phần đuôi',rank===3?tx`Giữ cả ba hướng, không bỏ gì.`:tx`Giữ $r=${rank}$ hướng đầu, bỏ các giá trị $${vec(ss.slice(rank))}$.`],
         ['Cộng bình phương phần bị bỏ',tx`$\|W-W_r\|_F^2=${rank===3?'0':ss.slice(rank).map(s=>fm(s)+'^2').join('+')+eq(err)}$. Không ma trận rank $r$ nào gần $W$ hơn thế.`]],
        'Các giá trị suy biến giảm nhanh thì cắt rank gần như không mất gì. Khi chúng xấp xỉ nhau, bỏ hướng nào cũng tiếc.',bars(['Giữ lại','Bỏ đi'],[total-err,err]));
    }
    case 'backprop': {
      const z=v.w*v.x,e=z-v.y,L=.5*sq(e),gx=v.mode==='detach'?0:e*v.w,gw=v.mode==='normal'?e*v.x:0;
      return out(gx,[['Loss $L$',L,''],['Gradient chảy về $x$',gx,''],['Gradient tích lũy cho $w$',v.mode==='freeze'?'$w$ đang bị đóng băng':gw,'']],
        [['Tính xuôi',tx`$z=wx=${fp(v.w)}\times ${fp(v.x)}${eq(z)}$, rồi $L=\tfrac12(z-y)^2${eq(L)}$`],
         ['Quy tắc chuỗi khi chưa can thiệp',tx`$\dfrac{\partial L}{\partial x}=(z-y)\,w${eq(e*v.w)}$ và $\dfrac{\partial L}{\partial w}=(z-y)\,x${eq(e*v.x)}$`],
         ['Áp dụng lựa chọn của bạn',v.mode==='detach'?'Tách $z$ cắt đứt đường đạo hàm ngay tại đó, nên cả $x$ lẫn $w$ đều không nhận được gì.':v.mode==='freeze'?'Đóng băng $w$ chỉ khiến $w$ không tích lũy gradient. Đường đi qua phép nhân về $x$ vẫn thông.':'Không can thiệp gì, cả $x$ và $w$ đều nhận gradient.']],
        'Muốn dùng một mạng cố định mà vẫn dạy được phần đứng trước nó, hãy đóng băng tham số của nó, đừng tách đầu ra. Trong PyTorch, nhánh bị tách có thể hiện gradient là None thay vì số 0.',bars(['Gradient về $x$','Gradient cho $w$'],[gx,gw]));
    }
    case 'gradient': {
      const mult=1-v.eta*v.curvature,next=mult*v.theta,before=.5*v.curvature*sq(v.theta),after=.5*v.curvature*sq(next);
      const size=Math.abs(Math.abs(mult)-1)<1e-9?0:Math.abs(mult)<1?-1:1;
      return out(after,[[tx`Vị trí mới $\theta_{\text{next}}$`,next,''],['Loss trước khi bước',before,''],['Loss sau khi bước',after,''],[tx`Hệ số co $|1-\eta c|$`,Math.abs(mult),'']],
        [['Độ dốc tại chỗ đang đứng',tx`$g=c\,\theta=${fm(v.curvature)}\times ${fp(v.theta)}${eq(v.curvature*v.theta)}$`],
         ['Bước một bước ngược chiều dốc',tx`$\theta_{\text{next}}=\theta-\eta g=(1-\eta c)\,\theta=${fp(mult)}\times ${fp(v.theta)}${eq(next)}$`],
         ['Xem loss lên hay xuống',tx`$L_{\text{next}}=\tfrac12 c\,\theta_{\text{next}}^2${eq(after)}$. Hệ số co $|1-\eta c|=${fm(Math.abs(mult))}$ ${size<0?'nhỏ hơn 1 nên ta tiến gần đáy hơn.':size>0?'lớn hơn 1 nên ta văng ra xa đáy hơn.':'đúng bằng 1 nên khoảng cách tới đáy không đổi.'}`]],
        tx`Nơi càng cong thì bước cho phép càng ngắn: cần $\eta<2/c$. Khi $1<\eta c<2$, bạn nhảy qua lại hai bên đáy nhưng vẫn xuống dần.`,bars(['Loss trước','Loss sau'],[before,after]));
    }
    case 'momentum': {
      const m=v.beta*v.old+(1-v.beta)*v.g;
      return out(m,[[tx`Momentum mới $m_{\text{next}}$`,m,''],['Hướng bước khi có momentum',-m,''],['Hướng bước của SGD thường',-v.g,'']],
        [['Phần nhớ từ quá khứ',tx`$\beta m=${fm(v.beta)}\times ${fp(v.old)}${eq(v.beta*v.old)}$`],
         ['Phần gradient mới góp vào',tx`$(1-\beta)\,g=${fm(1-v.beta)}\times ${fp(v.g)}${eq((1-v.beta)*v.g)}$`],
         ['Cộng lại',tx`$m_{\text{next}}${eq(m)}$. Bước đi sẽ theo hướng ngược dấu với số này.`]],
        tx`Với $\beta$ gần 1, gradient mới chỉ góp một phần rất nhỏ. Nó phải giữ hướng mới qua nhiều bước thì momentum mới chịu quay đầu.`,bars([tx`SGD: $-g$`,tx`Momentum: $-m_{\text{next}}$`],[-v.g,-m]));
    }
    case 'adam': {
      const m=(1-.9**v.t)*v.g,vv=(1-.99**v.t)*sq(v.g),mh=m/(1-.9**v.t),vh=vv/(1-.99**v.t),step=mh/(Math.sqrt(vh)+v.eps);
      return out(step,[['$m_t$ chưa sửa',m,''],['$v_t$ chưa sửa',vv,''],[tx`$\hat m_t$ đã sửa`,mh,''],['Hướng cập nhật đã chuẩn hóa',step,'']],
        [['Trung bình động còn lép ở những bước đầu',tx`Sau $t=${fm(v.t)}$ bước: $m_t=(1-0{,}9^{t})\,g${eq(m)}$ và $v_t=(1-0{,}99^{t})\,g^2${eq(vv)}$. Chúng bị kéo về phía 0 vì khởi đầu từ 0.`],
         ['Chia lại để bù phần thiếu',tx`$\hat m_t=\dfrac{m_t}{1-0{,}9^{t}}${eq(mh)}$ và $\hat v_t=\dfrac{v_t}{1-0{,}99^{t}}${eq(vh)}$`],
         ['Chuẩn hóa theo độ lớn của gradient',tx`$\dfrac{\hat m_t}{\sqrt{\hat v_t}+\varepsilon}${eq(step)}$. Cập nhật thật là số này nhân với $-\eta$.`]],
        tx`Gradient 0,5 hay 2 đều cho hướng cập nhật gần bằng $\pm 1$, vì Adam đã chia cho chính độ lớn của nó. Chỉ khi gradient nhỏ cỡ $\varepsilon$ thì bước đi mới ngắn lại.`,bars(['Gradient $g$','Hướng đã chuẩn hóa'],[v.g,step]));
    }
    case 'normalization': {
      const xs=[v.a,0,v.b],mean=sum(xs)/3,variance=sum(xs.map(x=>sq(x-mean)))/3,norm2=sq(v.scale)*3*variance/(variance+v.eps);
      return out(norm2,[['Trung bình',mean,''],['Phương sai (chia cho 3)',variance,''],[tx`$\|y\|^2$`,norm2,''],[tx`Mức trần $3\gamma^2$`,3*sq(v.scale),'']],
        [['Lấy trung bình ba tọa độ',tx`$x=${vec(xs)}$ nên $\mu${eq(mean)}$`],
         ['Tính phương sai quanh trung bình đó',tx`$\sigma^2=\tfrac13\sum_i(x_i-\mu)^2${eq(variance)}$`],
         ['Chuẩn hóa rồi nhân lại',tx`$\|y\|^2=\gamma^2\cdot\dfrac{3\sigma^2}{\sigma^2+\varepsilon}=${fm(sq(v.scale))}\times\dfrac{3\times ${fm(variance)}}{${fm(variance)}+${fm(v.eps)}}${eq(norm2)}$`]],
        tx`Đầu vào to đến mấy thì $\|y\|^2$ cũng không vượt $3\gamma^2$. Nhưng $\gamma$ là tham số được học, nên chính mức trần này có thể tăng dần trong lúc huấn luyện.`,bars([tx`$\|y\|^2$`,tx`Mức trần $3\gamma^2$`],[norm2,3*sq(v.scale)]));
    }
    case 'attention': {
      const ids=v.mask==='empty'?[]:v.mask==='causal'?[0,1]:[0,1,2],ks=[-1,0,1],vs=[-1,0,2],ps=ids.length?softmax(ids.map(i=>v.q*ks[i])):[],context=ids.length?sum(ps.map((p,j)=>p*vs[ids[j]])):'Không xác định';
      return out(ids.length,[['Số key đọc được',ids.length,''],['Vector ngữ cảnh',context,''],['Vị trí của query',1,'']],
        [['Áp mask trước khi tính softmax',ids.length?`Query được đọc các vị trí ${ids.join(', ')}.`:'Mọi vị trí đều bị che, không còn key nào.'],
         ['Chấm điểm rồi đổi thành xác suất',ids.length?tx`Điểm $q\,k_i$ là $${vec(ids.map(i=>v.q*ks[i]))}$, qua softmax thành $${vec(ps)}$.`:'Không còn số nào để chuẩn hóa nên không có phân phối xác suất.'],
         ['Lấy trung bình có trọng số các value',ids.length?tx`$\sum_i p_i v_i${eq(context)}$`:tx`Nếu cứ tính, mọi điểm đều là $-\infty$ và máy trả về NaN. Trong mã, bạn phải xử lý riêng hàng rỗng này.`]],
        tx`Bị che nghĩa là không nhận chút xác suất nào, và phần đó được chia lại cho các vị trí còn thấy. Key ở đây có một chiều nên hệ số $1/\sqrt{d_k}$ bằng 1.`,bars(ids.map(i=>'Vị trí '+i),ps));
    }
    case 'rope': {
      const a=v.omega*v.shift,b=v.omega*(v.shift+v.delta),dot=Math.cos(a)*Math.cos(b)+Math.sin(a)*Math.sin(b);
      return out(dot,[['Tích vô hướng sau khi quay',dot,''],[tx`$\cos(\omega\delta)$`,Math.cos(v.omega*v.delta),''],['Khoảng cách hai vị trí',v.delta,'']],
        [['Quay mỗi vector theo vị trí của nó',tx`Góc của vị trí đầu là $a=\omega p${eq(a)}$, của vị trí sau là $b=\omega(p+\delta)${eq(b)}$ (radian).`],
         ['Nhân hai vector',tx`$\cos a\cos b+\sin a\sin b${eq(dot)}$`],
         ['Vì sao $p$ biến mất?',tx`Tổng trên chính là $\cos(b-a)$, mà $b-a=\omega\delta$. Phần dời chung $p$ có mặt ở cả hai góc nên triệt tiêu.`]],
        tx`Thử kéo lượng dời chung: hai góc thay đổi, kết quả đứng yên. RoPE thật ghép nhiều cặp tọa độ với nhiều tần số, và mỗi cặp hoạt động đúng như thế này.`,bars(['Tích vô hướng',tx`$\cos(\omega\delta)$`],[dot,Math.cos(v.omega*v.delta)]));
    }
    case 'kv': {
      const bytes=2*32*(+v.length)*(+v.heads)*128*(+v.bytes),mib=bytes/2**20,baseline=mib*32/(+v.heads);
      return out(mib,[['K và V chiếm',mib,'MiB'],['Nếu dùng đủ 32 đầu KV',baseline,'MiB'],['So với trường hợp 32 đầu KV',(+v.heads)/32,'']],
        [['Đếm số phần tử của K và V',tx`$2\times 32\times ${fm(+v.length)}\times ${fm(+v.heads)}\times 128=${fm(bytes/(+v.bytes))}$ phần tử`],
         ['Nhân số byte mỗi phần tử',tx`$${fm(bytes/(+v.bytes))}\times ${fm(+v.bytes)}=${fm(bytes)}$ byte`],
         ['Đổi sang MiB',tx`$\dfrac{${fm(bytes)}}{2^{20}}${eq(mib)}$ MiB`]],
        'Cache dài ra theo từng token sinh thêm. Cho nhiều đầu query dùng chung một đầu KV (GQA) là cách cắt thẳng vào con số này: từ 32 xuống 8 đầu thì còn một phần tư.',bars(['Cấu hình đang chọn','Đủ 32 đầu KV'],[mib,baseline]));
    }
    case 'attention_cost': {
      const L=+v.length,B=v.mode==='tokens'?16384/L:16,elements=B*L*L,ratio=elements/(16*1024**2);
      return out(ratio,[['Số câu $B$',B,''],['Tổng số token $B L$',B*L,''],['Số cặp vị trí $B L^2$',elements,'mỗi đầu attention'],['Gấp bao nhiêu lần mốc',ratio,'']],
        [['Thứ gì được giữ cố định?',v.mode==='tokens'?tx`Giữ $B L=16\,384$ token, nên $B=16\,384/${fm(L)}=${fm(B)}$ câu.`:tx`Giữ $B=16$ câu, nên tổng số token tăng theo $L$ thành $${fm(B*L)}$.`],
         ['Đếm số cặp vị trí',tx`$B L^2=${fm(B)}\times ${fm(L)}^2=${fm(elements)}$`],
         ['So với mốc',tx`Mốc có $16\times 1\,024^2=${fm(16*1024**2)}$ cặp, vậy tỷ lệ là $${fm(ratio)}$.`]],
        'Giữ tổng số token thì câu dài gấp đôi chỉ tốn gấp đôi, vì số câu đã giảm một nửa. Giữ số câu thì tốn gấp bốn. Khi nghe “attention tăng bình phương”, hãy hỏi xem người ta đang giữ cố định thứ gì.',bars(['Mốc','Đang chọn'],[1,ratio]));
    }
    case 'lora': {
      const count=(+v.rank)*((+v.din)+(+v.dout)),full=(+v.din)*(+v.dout);
      return out(count,[['Tham số của LoRA',count,''],['Tham số của ma trận đầy đủ',full,''],['LoRA so với đầy đủ',count/full,'']],
        [['Hai ma trận nhỏ nhân lại',tx`$\Delta W=BA$, với $A$ cỡ $${fm(+v.rank)}\times ${fm(+v.din)}$ và $B$ cỡ $${fm(+v.dout)}\times ${fm(+v.rank)}$.`],
         ['Đếm tham số của cả hai',tx`$r\,(d_{\text{in}}+d_{\text{out}})=${fm(+v.rank)}\times(${fm(+v.din)}+${fm(+v.dout)})=${fm(count)}$`],
         ['So với ma trận đầy đủ',tx`$d_{\text{in}}\,d_{\text{out}}=${fm(full)}$, nên tỷ lệ là $${fm(count)}/${fm(full)}${eq(count/full)}$`]],
        tx`LoRA cộng hai cạnh của ma trận, còn ma trận đầy đủ nhân chúng. Ma trận càng lớn thì càng lợi. Với ma trận nhỏ và rank cao, LoRA có thể chẳng tiết kiệm được gì.`,bars(['LoRA','Ma trận đầy đủ'],[count,full]));
    }
    case 'teacher_mix': {
      const w=v.weight,arith=w*v.a+(1-w)*v.b,A=v.a**w*v.b**(1-w),B=(1-v.a)**w*(1-v.b)**(1-w),geo=A/(A+B);
      return out(geo,[['A theo trung bình cộng',arith,''],['A theo trung bình nhân',geo,''],['Tổng trước khi chuẩn hóa',A+B,'']],
        [['Trung bình cộng',tx`$w\,a+(1-w)\,b=${fm(w)}\times ${fm(v.a)}+${fm(1-w)}\times ${fm(v.b)}${eq(arith)}$`],
         ['Trung bình nhân cho từng lựa chọn',tx`$s_A=a^{w}\,b^{1-w}${eq(A)}$ và $s_B=(1-a)^{w}(1-b)^{1-w}${eq(B)}$`],
         ['Chia cho tổng để thành xác suất',tx`$\dfrac{s_A}{s_A+s_B}${eq(geo)}$`]],
        tx`Student đủ sức khớp mọi phân phối, học bằng tổng forward KL có trọng số, sẽ tới trung bình cộng. Học bằng tổng reverse KL thì tới trung bình nhân, nơi một teacher chê mạnh là đủ kéo xác suất xuống.`,bars(['Trung bình cộng','Trung bình nhân'],[arith,geo]));
    }
    case 'routing': {
      const u=v.domain,w=v.weight,q1=u*.9+(1-u)*.4,q2=u*.3+(1-u)*.8,soft=w*q1+(1-w)*q2,hard=w>=.5?q1:q2,oracle=u*.9+(1-u)*.8;
      return out(soft,[['Trộn mềm hai teacher',soft,''],['Chọn hẳn một teacher',hard,''],['Hỏi đúng người cho từng loại bài',oracle,''],['Teacher 1 / teacher 2',`${f(q1)} / ${f(q2)}`,'']],
        [['Điểm trung bình của từng teacher',tx`$q_1=0{,}9\,u+0{,}4\,(1-u)${eq(q1)}$ và $q_2=0{,}3\,u+0{,}8\,(1-u)${eq(q2)}$, với $u=${fm(u)}$`],
         ['Trộn mềm hoặc chọn hẳn',tx`Trộn mềm được $w\,q_1+(1-w)\,q_2${eq(soft)}$. Chọn hẳn thì lấy teacher ${w>=.5?'1':'2'}, được $${fm(hard)}$.`],
         ['Nếu biết trước loại bài',tx`Gửi bài A cho teacher 1, bài B cho teacher 2: $0{,}9\,u+0{,}8\,(1-u)${eq(oracle)}$`]],
        'Một trọng số chung cho mọi bài không thể thắng cách hỏi đúng người. Phần chênh giữa hai con số cho biết việc nhận ra loại bài đáng giá bao nhiêu.',bars(['Trộn mềm','Chọn hẳn','Đúng người'],[soft,hard,oracle]));
    }
    case 'return': {
      const terms=[1,2*v.gamma,10*sq(v.gamma)],G=sum(terms);
      return out(G,[['Return $G_0$',G,''],['Phần nhận ngay',1,''],['Phần đến sau, đã chiết khấu',G-1,'']],
        [['Viết dãy reward',tx`$r=[1;\ 2;\ 10]$ và $\gamma=${fm(v.gamma)}$`],
         ['Chiết khấu từng phần',tx`Giữ nguyên $1$. Bước sau: $2\gamma${eq(terms[1])}$. Bước sau nữa: $10\gamma^2${eq(terms[2])}$.`],
         ['Cộng lại',tx`$G_0=1+${fm(terms[1])}+${fm(terms[2])}${eq(G)}$`]],
        tx`Phần thưởng lớn nhất nằm ở cuối, nên $\gamma$ quyết định mô hình có chịu đợi hay không. Ở $\gamma=0$, nó chỉ nhìn thấy điểm 1 trước mắt.`,bars(['$r_0$',tx`$\gamma r_1$`,tx`$\gamma^2 r_2$`],terms));
    }
    case 'td': {
      const b=v.boundary==='terminal'?0:1,y=1+.9*b*v.next;
      return out(y,[['Mục tiêu TD $y$',y,''],['Có tính tiếp tương lai không, $b$',b,''],['Sai số TD nếu đang đoán $Q=1$',y-1,'']],
        [['Phần chắc chắn',tx`Reward vừa nhận là $r=1$, chiết khấu $\gamma=0{,}9$.`],
         ['Tương lai còn hay hết?',b?'Ta chỉ ngừng thu dữ liệu, ván vẫn còn. Giá trị của trạng thái cuối cùng quan sát được phải tính vào, $b=1$.':'Ván đã kết thúc thật, phía sau không còn điểm nào, $b=0$.'],
         ['Ghép lại',tx`$y=r+\gamma\,b\,V_{\text{next}}=1+0{,}9\times ${b}\times ${fp(v.next)}${eq(y)}$`]],
        'Nhầm hết giờ thành hết ván, bạn dạy mô hình rằng tương lai ở đó bằng 0. Lỗi hay gặp thứ hai là lấy nhầm trạng thái đầu của ván mới làm trạng thái kế tiếp.',bars(['Reward','Phần tương lai','Mục tiêu $y$'],[1,.9*b*v.next,y]));
    }
    case 'gae': {
      const b=+v.bootstrap,d0=1+.9*.5-1,d1=2+.9*b*1-.5,A=d0+.9*v.lambda*d1;
      return out(A,[[tx`Sai số TD $\delta_0$`,d0,''],[tx`Sai số TD $\delta_1$`,d1,''],['Advantage $A_0$',A,''],['Mục tiêu cho critic, $A_0+V_0$',A+1,'']],
        [['Tính sai số TD ở từng bước',tx`$\delta_0=1+0{,}9\times 0{,}5-1${eq(d0)}$ và $\delta_1=2+0{,}9\times ${b}\times 1-0{,}5${eq(d1)}$`],
         ['Đi ngược từ cuối về đầu',tx`Bước cuối: $A_1=\delta_1$. Bước đầu cộng thêm một phần của nó: $A_0=\delta_0+\gamma\lambda A_1$.`],
         ['Thay số',tx`$A_0=${fm(d0)}+0{,}9\times ${fm(v.lambda)}\times ${fm(d1)}${eq(A)}$`]],
        tx`$\lambda=0$ chỉ tin một bước rồi dựa vào critic. $\lambda=1$ cộng hết reward thật của đoạn, ít lệ thuộc critic hơn nhưng dao động nhiều hơn.`,bars([tx`$\delta_0$`,tx`$\gamma\lambda\delta_1$`,'$A_0$'],[d0,.9*v.lambda*d1,A]));
    }
    case 'ppo': {
      const clipped=clamp(v.ratio,1-v.eps,1+v.eps),raw=v.ratio*v.adv,other=clipped*v.adv,L=Math.min(raw,other);
      return out(L,[['Chưa cắt, $rA$',raw,''],[tx`Đã cắt, $\operatorname{clip}(r)\,A$`,other,''],['Mục tiêu cần tăng',L,''],['Loss đưa cho optimizer',-L,'']],
        [['Cắt tỷ số vào khoảng cho phép',tx`Khoảng cho phép là $[${fm(1-v.eps)};\ ${fm(1+v.eps)}]$, nên $r=${fm(v.ratio)}$ ${Math.abs(clipped-v.ratio)<1e-12?'được giữ nguyên':tx`bị cắt còn $${fm(clipped)}$`}.`],
         ['Nhân với advantage, nhớ giữ dấu',tx`$rA=${fm(v.ratio)}\times ${fp(v.adv)}${eq(raw)}$ và $\operatorname{clip}(r)\,A${eq(other)}$`],
         ['Lấy số nhỏ hơn',tx`$\min(${fm(raw)};\ ${fm(other)})=${fm(L)}$`]],
        v.adv>0?'Hành động tốt: khi tỷ số đã vượt biên trên, tăng nữa cũng không được thêm điểm, nên gradient tắt. Đổi dấu $A$ rồi thử lại, bạn sẽ thấy phía bị chặn cũng đổi.':v.adv<0?'Hành động dở: nếu tỷ số còn tăng, mục tiêu tụt mãi không bị chặn, để policy bị kéo xuống. Phía được chặn là khi tỷ số đã giảm dưới biên dưới.':'$A=0$ thì mẫu này không đẩy policy theo hướng nào. Cho $A$ khác 0 để thấy phép cắt hoạt động.',bars(['$rA$',tx`$\operatorname{clip}(r)\,A$`,tx`$\min$`],[raw,other,L]));
    }
    case 'group': {
      const rewards=[1,1,1,v.last],total=sum(rewards),mean=total/4,den=v.std==='sample'?3:4,sd=Math.sqrt(sum(rewards.map(x=>sq(x-mean)))/den),coeff=rewards.map(x=>(x-(v.base==='loo'?(total-x)/3:mean))/(sd+1e-8));
      return out(coeff[3],[['Trung bình cả nhóm',mean,''],['Độ lệch chuẩn',sd,''],['Hệ số của câu thứ tư',coeff[3],''],['Tổng bốn hệ số',sum(coeff),'']],
        [['Trung bình của nhóm',tx`$R=${vec(rewards)}$ có trung bình $${fm(mean)}$`],
         ['Độ lệch chuẩn',tx`Chia cho $${v.std==='sample'?'n-1=3':'n=4'}$ rồi lấy căn: $\text{std}${eq(sd)}$`],
         ['Trừ mức so sánh rồi chia',tx`Câu thứ tư được so với ${v.base==='loo'?tx`trung bình ba câu còn lại là $1$`:tx`trung bình cả nhóm là $${fm(mean)}$`}, nên $A_4=\dfrac{${fm(v.last)}-${fm(v.base==='loo'?1:mean)}}{${fm(sd)}+10^{-8}}${eq(coeff[3])}$`]],
        'Bốn câu cùng điểm thì mọi hệ số bằng 0, và prompt đó không dạy được gì. Khi chỉ một câu khác biệt, hệ số của nó bị độ lệch chuẩn kéo về cùng một độ lớn, dù nó hơn nhiều hay chỉ hơn chút xíu.',bars(['Câu 1','Câu 2','Câu 3','Câu 4'],coeff));
    }
    case 'goodhart': {
      const truth=v.theta-sq(v.theta);
      return out(truth,[['Điểm đo được',v.theta,''],['Lợi ích thật (giả định)',truth,''],[tx`$\theta$ tốt nhất cho lợi ích thật`,.5,'']],
        [['Hai thước đo cho cùng một vị trí',tx`Điểm đo là $\theta$, tăng mãi. Lợi ích thật là $\theta-\theta^2$, có đỉnh.`],
         ['Tìm đỉnh của lợi ích thật',tx`Đạo hàm $1-2\theta=0$ tại $\theta=0{,}5$.`],
         ['Đọc vị trí đang chọn',tx`$${fm(v.theta)}-${fm(v.theta)}^2${eq(truth)}$${v.theta>.5?'. Bạn đã đi quá đỉnh, nên điểm đo càng cao thì lợi ích càng thấp.':v.theta<.5?'. Bạn còn ở sườn lên, hai thước đo đang cùng chiều.':'. Bạn đang đứng đúng đỉnh.'}`]],
        tx`Trước đỉnh, điểm đo là người dẫn đường tốt. Sau đỉnh, nó vẫn báo tin vui trong khi mục tiêu thật đang giảm. Chỉ nhìn điểm đo, bạn không biết mình đã qua đỉnh chưa.`,bars(['Điểm đo','Lợi ích thật'],[v.theta,truth]));
    }
    case 'dpo': {
      const gap=v.policy-v.reference,z=v.beta*gap,L=softplus(-z),grad=-v.beta*sigmoid(-z);
      return out(L,[['Khoảng cách so với tham chiếu, $m$',gap,''],[tx`Xác suất xếp đúng $\sigma(\beta m)$`,sigmoid(z),''],['Loss DPO',L,''],[tx`Gradient $\partial L/\partial m$`,grad,'']],
        [['Trừ phần của mô hình tham chiếu',tx`$m=${fm(v.policy)}-${fp(v.reference)}${eq(gap)}$. Đây là phần mà mô hình đang học đã nghiêng thêm.`],
         ['Nhân độ dốc',tx`$\beta m=${fm(v.beta)}\times ${fp(gap)}${eq(z)}$`],
         ['Đổi thành loss',tx`$L=-\ln\sigma(\beta m)${eq(L)}$, và $\partial L/\partial m=-\beta\,\sigma(-\beta m)${eq(grad)}$`]],
        'Gradient luôn âm, nên DPO luôn muốn nới khoảng cách, chỉ là càng xa càng nhẹ tay. Khoảng cách có thể rộng ra nhờ câu bị loại tụt xuống, trong khi câu được chọn không hề tăng.',bars(['Loss','Độ lớn gradient'],[L,Math.abs(grad)]));
    }
    case 'ipo': {
      const target=1/(2*v.beta),res=v.gap-target,L=sq(res);
      return out(L,[['Mức đích',target,''],['Khoảng cách hiện tại $m$',v.gap,''],['Loss bình phương',L,''],[tx`Gradient $\partial L/\partial m$`,2*res,'']],
        [['Mức đích nằm ở đâu?',tx`$m^*=\dfrac{1}{2\beta}=\dfrac{1}{2\times ${fm(v.beta)}}${eq(target)}$`],
         ['Đang lệch đích bao nhiêu?',tx`$m-m^*=${fm(v.gap)}-${fm(target)}${eq(res)}$`],
         ['Bình phương độ lệch',tx`$L=(m-m^*)^2${eq(L)}$, và gradient $2(m-m^*)${eq(2*res)}$`]],
        'Chưa tới đích thì gradient âm, đẩy khoảng cách rộng ra. Vượt đích thì gradient đổi dấu và kéo lại. DPO không có lực kéo ngược này. Khi so với mã nguồn, nhớ kiểm tra người ta cộng hay lấy trung bình log-xác suất.',bars(['Hiện tại','Mức đích'],[v.gap,target]));
    }
    case 'simpo': {
      const z=v.beta*v.gap-v.margin,L=softplus(-z),grad=-v.beta*sigmoid(-z);
      return out(L,[[tx`Phần vượt biên $\beta d-\gamma$`,z,''],['Loss SimPO',L,''],[tx`Gradient $\partial L/\partial d$`,grad,'']],
        [['Khoảng cách điểm trung bình',tx`$d=${fm(v.gap)}$, tính trên mỗi token nên câu dài không tự động bị thiệt.`],
         ['Trừ biên phải vượt',tx`$\beta d-\gamma=${fm(v.beta)}\times ${fp(v.gap)}-${fm(v.margin)}${eq(z)}$`],
         ['Đổi thành loss',tx`$L=\operatorname{softplus}\!\big(${fm(-z)}\big)${eq(L)}$`]],
        tx`Khi $\beta d=\gamma$, loss bằng $\ln 2$ chứ chưa bằng 0, và gradient vẫn đẩy tiếp. Biên $\gamma$ làm cặp đã xếp đúng vẫn còn bị đẩy mạnh, nó không phải điểm dừng.`,bars(['Loss','Độ lớn gradient'],[L,Math.abs(grad)]));
    }
    case 'kto': {
      const sign=+v.label,z=sign*v.beta*(v.ratio-v.z),u=sigmoid(z),L=1-u;
      return out(L,[['Độ hài lòng $u$',u,''],['Loss $1-u$',L,''],[tx`Gradient $\partial L/\partial\ell$`,-sign*v.beta*u*(1-u),'']],
        [['Hơn hay kém điểm mốc?',tx`$\ell-z=${fm(v.ratio)}-${fm(v.z)}${eq(v.ratio-v.z)}$`],
         ['Gắn dấu của nhãn rồi qua sigmoid',tx`$s=${sign>0?'+1':'-1'}$, nên $u=\sigma\big(${fm(z)}\big)${eq(u)}$`],
         ['Lấy phần còn thiếu',tx`$L=1-u${eq(L)}$`]],
        'Gradient lớn nhất ở quanh điểm mốc và tắt dần ở hai đầu. Câu đã rất tốt không bị đẩy nữa, còn câu sai quá xa cũng gần như bị bỏ qua.',bars(['Độ hài lòng $u$','Loss'],[u,L]));
    }
    case 'bradley': {
      const a=v.a+v.offset,b=v.b+v.offset,p=sigmoid(a-b);
      return out(p,[['Điểm của A sau khi cộng',a,''],['Điểm của B sau khi cộng',b,''],['Xác suất A được thích hơn',p,''],['Loss nếu người chấm chọn A',softplus(-(a-b)),'']],
        [['Cộng thêm vào cả hai điểm',tx`$r_A=${fm(v.a)}+${fp(v.offset)}${eq(a)}$ và $r_B=${fm(v.b)}+${fp(v.offset)}${eq(b)}$`],
         ['Lấy hiệu',tx`$r_A-r_B${eq(a-b)}$. Phần cộng thêm có ở cả hai bên nên triệt tiêu.`],
         ['Đổi hiệu thành xác suất',tx`$P(A\succ B)=\sigma(${fm(a-b)})${eq(p)}$`]],
        'Kéo phần cộng thêm tới đâu, xác suất cũng đứng yên. Vì vậy hai reward model có thể cho điểm rất khác nhau mà vẫn xếp hạng y hệt. Nhân cả hai điểm với một số thì khác: hiệu thay đổi, và xác suất đổi theo.',bars(['A được thích hơn','B được thích hơn'],[p,1-p]));
    }
    case 'kl_gradient': {
      const p=v.p,t=v.teacher,forward=t*log(t/p)+(1-t)*log((1-t)/(1-p)),reverse=p*log(p/t)+(1-p)*log((1-p)/(1-t)),gf=p-t,gr=p*(1-p)*(log(p/(1-p))-log(t/(1-t)));
      return out(gf,[[tx`Forward KL, $${kl2('T','S')}$`,forward,'nat'],[tx`Reverse KL, $${kl2('S','T')}$`,reverse,'nat'],['Gradient của forward KL theo $z$',gf,''],['Gradient của reverse KL theo $z$',gr,'']],
        [['Logit nhích thì xác suất nhích bao nhiêu?',tx`$\dfrac{dp}{dz}=p(1-p)${eq(p*(1-p))}$`],
         ['Chiều forward',tx`$g_{\text{fwd}}=p-t=${fm(p)}-${fm(t)}${eq(gf)}$. Phần $p(1-p)$ đã triệt tiêu.`],
         ['Chiều reverse',tx`$g_{\text{rev}}=p(1-p)\,\big(\operatorname{logit}p-\operatorname{logit}t\big)${eq(gr)}$. Ở đây $p(1-p)$ vẫn còn đứng nhân ở ngoài.`]],
        tx`Hai gradient cùng dấu và cùng bằng 0 khi $p=t$, nhưng độ mạnh khác hẳn. Khi student gần như bỏ hẳn một token ($p$ sát 0), reverse KL gần như không đẩy, còn forward KL vẫn kéo mạnh.`,bars(['Gradient forward','Gradient reverse'],[gf,gr]));
    }
    case 'masking': {
      const docs=['A','A','B','B'],q=+v.query,keys=[0,1,2,3].filter(i=>i<=q&&(v.attention==='global'||docs[i]===docs[q])),valid=v.boundary==='yes'?[1,2,3]:[1,3];
      const leak=v.attention==='global'&&q>=2;
      return out(valid.length,[['Số token đích được tính loss',valid.length,''],['Vị trí mà query đọc được',keys.join(', '),''],['Vị trí các token đích',valid.join(', '),'']],
        [['Xem hai tài liệu nằm ở đâu','Vị trí 0 và 1 thuộc tài liệu A, vị trí 2 và 3 thuộc tài liệu B.'],
         ['Mask attention: ai nhìn thấy ai',`Vị trí ${q} đọc được các vị trí ${keys.join(', ')}.${leak?' Nó đang nhìn sang cả tài liệu A.':''}`],
         ['Mask loss: token nào bị chấm điểm',v.boundary==='yes'?'Giữ cả ba đích 1, 2, 3. Đích số 2 bắt cuối tài liệu A phải đoán chữ đầu của tài liệu B.':'Bỏ đích số 2 ở chỗ nối, còn hai đích 1 và 3.']],
        'Tách attention không tự bỏ đích ở chỗ nối, và bỏ đích ở chỗ nối cũng không ngăn tài liệu B đọc trộm tài liệu A. Quên một trong hai, mã vẫn chạy và loss vẫn giảm, nên lỗi này rất khó thấy.',bars(['Đích được tính','Đích bị bỏ'],[valid.length,3-valid.length]));
    }
    case 'reduction': {
      const token=(v.na*v.loss+v.nb)/(v.na+v.nb),sequence=(v.loss+1)/2;
      return out(token,[['Trung bình theo token',token,''],['Trung bình theo câu',sequence,''],['Phần tiếng nói của câu A khi tính theo token',v.na/(v.na+v.nb),'']],
        [['Có gì trong tay',tx`Câu A: $n_A=${fm(v.na)}$ token, loss trung bình $${fm(v.loss)}$. Câu B: $n_B=${fm(v.nb)}$ token, loss trung bình $1$.`],
         ['Mỗi token một phiếu',tx`$\dfrac{${fm(v.na)}\times ${fm(v.loss)}+${fm(v.nb)}\times 1}{${fm(v.na)}+${fm(v.nb)}}${eq(token)}$`],
         ['Mỗi câu một phiếu',tx`$\dfrac{${fm(v.loss)}+1}{2}${eq(sequence)}$`]],
        'Tính theo token thì câu dài nói to hơn. Tính theo câu thì câu ngắn được ngang tiếng nói. Lỗi hay gặp là gộp gradient từ nhiều máy bằng cách lấy trung bình các trung bình, trong khi mỗi máy có số token khác nhau.',bars(['Theo token','Theo câu'],[token,sequence]));
    }
    case 'mixture': {
      const q=v.share,share=q*1000/(q*1000+(1-q)*100);
      return out(share,[['Tỷ lệ tài liệu từ nguồn A',q,''],['Tỷ lệ token từ nguồn A',share,''],['Số token A trong tổng đã định',share*v.budget,'kỳ vọng'],['Số token B trong tổng đã định',(1-share)*v.budget,'kỳ vọng']],
        [['Mỗi lần rút mang về bao nhiêu token?',tx`Nguồn A góp $${fm(q)}\times 1\,000=${fm(q*1000)}$, nguồn B góp $${fm(1-q)}\times 100=${fm((1-q)*100)}$ token, tính trung bình.`],
         ['Đổi sang tỷ lệ token',tx`$\dfrac{${fm(q*1000)}}{${fm(q*1000)}+${fm((1-q)*100)}}${eq(share)}$`],
         ['Chia tổng số token đã định',tx`Với $${fm(v.budget)}$ token, nguồn A chiếm khoảng $${fm(v.budget*share)}$ token về lâu dài.`]],
        'Rút hai nguồn ngang nhau mà nguồn A vẫn chiếm tới $10/11$ số token, chỉ vì tài liệu của nó dài gấp mười. Muốn chia đều token, bạn phải rút nguồn B nhiều hơn hẳn.',bars(['Token nguồn A','Token nguồn B'],[share,1-share]));
    }
    case 'retention': {
      const theta=2*v.alpha,old=.5*sq(theta),fresh=.5*sq(theta-2);
      return out(old,[[tx`Điểm tốt nhất $\theta^*$`,theta,''],['Loss của việc cũ',old,''],['Loss của việc mới',fresh,''],['Loss tổng có trọng số',(1-v.alpha)*old+v.alpha*fresh,'']],
        [['Hai việc kéo về hai phía',tx`Việc cũ muốn $\theta=0$, việc mới muốn $\theta=2$.`],
         ['Tìm chỗ hai lực cân bằng',tx`Đạo hàm của tổng là $(1-\alpha)\,\theta+\alpha\,(\theta-2)=\theta-2\alpha$. Cho bằng 0 ta được $\theta^*=2\alpha=${fm(theta)}$.`],
         ['Mỗi việc trả giá bao nhiêu?',tx`$L_{\text{old}}=\tfrac12\times ${fm(theta)}^2${eq(old)}$ và $L_{\text{new}}=\tfrac12\times(${fm(theta)}-2)^2${eq(fresh)}$`]],
        tx`Đây là vì sao người ta trộn lại một ít dữ liệu cũ: nó giữ $\alpha$ dưới 1. Vì loss tăng theo bình phương, chừa lại một phần nhỏ cho việc cũ đã đỡ được khá nhiều.`,bars(['Loss việc cũ','Loss việc mới'],[old,fresh]));
    }
    case 'coverage': {
      return out(-v.policy,[['Phần policy đặt vào hành động chưa thấy',v.policy,''],['Reward kỳ vọng nếu $r(B)=+1$',v.policy,''],['Reward kỳ vọng nếu $r(B)=-1$',-v.policy,'']],
        [['Dữ liệu nói được gì?','Mọi dòng đều là A với reward 0. Không có dòng nào về B.'],
         ['Hai thế giới cùng khớp dữ liệu','Trong thế giới thứ nhất $r(B)=+1$, trong thế giới thứ hai $r(B)=-1$. Dữ liệu trông y hệt nhau ở cả hai.'],
         ['Nhưng kết quả trái ngược',tx`$V_{+}=${fm(v.policy)}$ còn $V_{-}=${fm(-v.policy)}$. Bạn không biết mình đang ở thế giới nào.`]],
        'Mô hình lớn hơn hay train lâu hơn không giúp được, vì thông tin về B không hề nằm trong dữ liệu. Phần xác suất bạn đặt vào B chính là phần bạn đang đánh cược.',bars(['Nếu $r(B)=+1$','Nếu $r(B)=-1$'],[v.policy,-v.policy]));
    }
    case 'cql': {
      const Q=[1,v.q,0],p=softmax(Q),beta=[v.frequency,1-v.frequency,0],m=Math.max(...Q),lse=m+log(sum(Q.map(x=>exp(x-m)))),pen=lse-sum(Q.map((q,i)=>q*beta[i])),grad=p.map((x,i)=>v.alpha*(x-beta[i]));
      return out(grad[1],[['Phần phạt $C$',pen,''],[tx`$\alpha C$`,v.alpha*pen,''],[tx`Gradient theo $Q_1$`,grad[1],''],['Tổng ba gradient',sum(grad),'']],
        [['Điểm số muốn chọn hành động nào?',tx`$Q=${vec(Q)}$ qua softmax thành $p\approx ${vec(p)}$`],
         ['So với điểm trung bình trong dữ liệu',tx`$C=\log\sum_a e^{Q_a}-\mathbb E_{\text{data}}[Q]\approx ${fm(lse)}-${fp(lse-pen)}\approx ${fm(pen)}$`],
         ['Gradient cho từng hành động',tx`$\alpha\,(p-\beta_{\text{data}})\approx ${vec(grad)}$. Gradient dương thì điểm bị kéo xuống khi ta đi ngược gradient.`]],
        'Hành động được chấm điểm cao hơn mức nó xuất hiện trong dữ liệu thì bị kéo xuống, ngược lại thì được nâng lên. Ba gradient cộng lại bằng 0, nên phần phạt chỉ sắp lại tương quan giữa các hành động.',bars(['Theo $Q_0$','Theo $Q_1$','Theo $Q_2$'],grad));
    }
    case 'expectile': {
      const a=v.tau*v.p,b=(1-v.tau)*(1-v.p),value=a*v.m/(a+b),mean=v.p*v.m,quant=v.tau<=1-v.p?0:v.m;
      return out(value,[['Expectile',value,''],['Trung bình',mean,''],[tx`Quantile tại $\tau$`,quant,''],['Giá trị lớn nhất có thể',v.m,'']],
        [['Hai giá trị có thể gặp',tx`$X=${fm(v.m)}$ với xác suất $${fm(v.p)}$, và $X=0$ với xác suất $${fm(1-v.p)}$.`],
         ['Hai lực kéo cân bằng nhau',tx`Kéo lên: $\tau p\,(M-e)$. Kéo xuống: $(1-\tau)(1-p)\,e$. Expectile là chỗ hai bên bằng nhau.`],
         ['Giải ra $e$',tx`$e=\dfrac{\tau pM}{\tau p+(1-\tau)(1-p)}\approx\dfrac{${fm(a*v.m)}}{${fm(a)}+${fm(b)}}\approx ${fm(value)}$`]],
        tx`Expectile trượt êm từ trung bình lên phía giá trị cao khi $\tau$ tăng. Quantile thì nhảy thẳng từ 0 lên $M$, vì nó chỉ quan tâm xác suất chứ không quan tâm cách bao xa.`,bars(['Trung bình','Expectile','Quantile'],[mean,value,quant]));
    }
    case 'stability': {
      const a=1-v.eta,b=v.eta*v.coupling,n=+v.n,x=n===0?0:n*a**(n-1)*b,y=a**n,norm=Math.hypot(x,y),rho=Math.abs(a);
      return out(norm,[[tx`Bán kính phổ $\rho(M)$`,rho,''],[tx`Thành phần 1 của $\delta_n$`,x,''],[tx`Thành phần 2 của $\delta_n$`,y,''],[tx`Độ dài $\|\delta_n\|$`,norm,'']],
        [['Viết ma trận bằng số',tx`$M=\begin{pmatrix}${fm(a)} & ${fm(b)}\\ 0 & ${fm(a)}\end{pmatrix}$, bắt đầu từ $\delta_0=(0;\ 1)$`],
         [tx`Nhân $n$ lần`,tx`Với $a=1-\eta$ và $b=\eta h$: $\delta_n=(n\,a^{n-1}b;\ a^n)\approx(${fm(x)};\ ${fm(y)})$`],
         ['Lâu dài và trước mắt',tx`$\rho=|1-\eta|=${fm(rho)}$ ${Math.abs(rho-1)<1e-9?'đúng ở ranh giới':rho<1?'nhỏ hơn 1 nên cuối cùng sai số sẽ tắt':'lớn hơn 1 nên sai số sẽ nổ'}. Còn ở bước $${n}$, độ dài đang là $${fm(norm)}$, so với $1$ lúc đầu.`]],
        tx`Trong tích $n\,a^{n-1}$, số $n$ tăng trước rồi lũy thừa mới kịp thắng. Vì thế sai số có thể phình lên nhiều lần dù bán kính phổ nhỏ hơn 1. Kéo $n$ từ 0 để xem nó lên rồi xuống.`,bars(['Lúc đầu',tx`Sau $n$ bước`],[1,norm]));
    }
    case 'resampling': {
      const p=v.weight/(v.weight+1),mean=2*p-1,correct=p*(.5/p)+(1-p)*(.5/(1-p))*(-1);
      return out(mean,[['Tỷ lệ lần may sau khi lấy lại mẫu',p,''],['Reward trung bình sau khi lấy lại mẫu',mean,''],['Reward trung bình thật',0,''],['Sau khi sửa bằng trọng số ngược',correct,'']],
        [['Sự thật ban đầu',tx`Cùng một hành động, $+1$ và $-1$ mỗi bên $1/2$, nên trung bình là $0$.`],
         ['Rút lại, ưu tiên lần may',tx`Trọng số $${fm(v.weight)}$ cho lần may và $1$ cho lần rủi, nên tỷ lệ may thành $\dfrac{${fm(v.weight)}}{${fm(v.weight)}+1}${eq(p)}$`],
         ['Tính lại trung bình',tx`$\mathbb E_q[R]=2q(+1)-1${eq(mean)}$. Chia mỗi mẫu cho mức ưu tiên của nó thì trung bình quay về $0$.`]],
        'Hành động chẳng thay đổi gì, chỉ có ký ức về nó đẹp lên. Ưu tiên theo chất lượng của hành động thì được, còn ưu tiên theo may rủi của từng lần thử sẽ dạy mô hình tin vào vận may.',bars(['Thật','Sau khi lấy lại mẫu','Sau khi sửa'],[0,mean,correct]));
    }
    case 'model_bias': {
      const truthB=10*v.truth,predB=10*v.model,error=v.mode==='oracle'?Math.abs(v.model-v.truth):v.proxy,penB=predB-10*error,chooseB=penB>6,value=chooseB?truthB:6;
      return out(value,[['Planner chọn',chooseB?'B':'A',''],['Điểm thật nhận được',value,''],['Điểm của B theo mô hình',predB,''],['Điểm của B sau khi phạt',penB,'']],
        [['Mô hình nghĩ gì, sự thật ra sao?',tx`A chắc chắn được $6$. B được mô hình chấm $${fm(predB)}$, ${predB>truthB?'trong khi thật ra chỉ đáng':'còn giá trị thật là'} $${fm(truthB)}$.`],
         ['Trừ điểm vì chưa chắc chắn',tx`${v.mode==='oracle'?tx`Dùng sai số thật $|\hat p_B-p_B|=${fm(error)}$`:tx`Dùng sai số ước lượng $${fm(error)}$`}, nên B còn $${fm(predB)}-10\times ${fm(error)}${eq(penB)}$`],
         ['Chọn rồi trả giá ngoài đời',tx`So $6$ với $${fm(penB)}$, planner chọn ${chooseB?'B':'A'}. Trong thế giới thật nó nhận $${fm(value)}$ điểm.`]],
        'Planner đi tìm đúng chỗ mô hình lạc quan nhất, nên một lỗi nhỏ của mô hình dễ bị khai thác. Mức phạt chỉ cứu được bạn khi ước lượng sai số đủ lớn ở đúng chỗ mô hình sai.',bars(['A','B, giá trị thật','B, theo mô hình','B, sau khi phạt'],[6,truthB,predB,penB]));
    }
    case 'return_conditioning': {
      const p=v.success,baseline=.25+.5*p,opt=Math.max(.5,p);
      return out(p,[['Bắt chước các lượt được 1 điểm',p,''],['Policy đã sinh ra dữ liệu',baseline,''],['Hành động tốt nhất',opt,''],['Tỷ lệ xổ số trong các lượt được 1 điểm',1,'']],
        [['Policy cũ được bao nhiêu?',tx`Một nửa an toàn, một nửa xổ số: $\tfrac12\times 0{,}5+\tfrac12\times ${fm(p)}${eq(baseline)}$`],
         ['Lọc các lượt được đúng 1 điểm','Chỉ xổ số mới cho được 1 điểm, nên mọi lượt còn lại đều là xổ số. Bắt chước chúng nghĩa là luôn mua xổ số.'],
         ['Mua xổ số thật',tx`Lần này vé được quay lại từ đầu, và reward kỳ vọng là $${fm(p)}$. Chọn an toàn thì được $0{,}5$.`]],
        p<.5?'Nhìn vào người thắng, bạn thấy ai cũng chơi xổ số. Bạn không thấy những người đã trượt, vì họ bị lọc mất. Ở đây làm theo người thắng lại kém hơn chọn an toàn.':p>.5?'Lần này bắt chước người thắng là đúng, vì vé số trúng hơn một nửa số lần. Kéo xác suất xuống dưới 0,5 để thấy cũng cách lọc ấy bắt đầu dẫn sai đường.':'Tại đúng 0,5, hai hành động đáng giá như nhau. Kéo xác suất xuống thấp hơn để thấy cách lọc này dẫn sai đường.',bars(['Bắt chước người thắng','Policy cũ','Tốt nhất'],[p,baseline,opt]));
    }
    case 'rtg': {
      const g=v.budget/v.scale,next=(v.budget-1)/v.scale,wrong=g-1;
      return out(next,[['Mục tiêu trước khi nhận reward',g,''],['Mục tiêu còn lại, tính đúng',next,''],['Mục tiêu còn lại nếu trừ thẳng 1',wrong,'']],
        [['Đổi mục tiêu sang thang của mô hình',tx`$g=\dfrac{G}{\text{scale}}=\dfrac{${fm(v.budget)}}{${fm(v.scale)}}${eq(g)}$`],
         ['Trừ reward khi còn ở thang gốc',tx`$G-r=${fm(v.budget)}-1=${fm(v.budget-1)}$`],
         ['Đổi lại sang thang của mô hình',tx`$g_{\text{next}}=\dfrac{${fm(v.budget-1)}}{${fm(v.scale)}}${eq(next)}$, tức là chỉ được trừ $1/${fm(v.scale)}$ ở thang này.`]],
        'Trừ thẳng 1 vào con số đã chia tỷ lệ là lỗi rất dễ mắc, và mô hình sẽ lập tức nhận một mục tiêu nó chưa từng gặp. Đặt mục tiêu cao cũng không làm mô hình tự nhiên đạt được mức đó.',bars(['Trước','Tính đúng','Tính sai'],[g,next,wrong]));
    }
    case 'evidence': {
      const lb=v.delta-1.645*v.se,ok=lb>-v.margin;
      return out(lb,[[tx`Chênh lệch đo được $\hat\Delta$`,v.delta,''],[tx`Cận dưới $\mathrm{LB}$`,lb,''],['Ngưỡng còn chấp nhận được',-v.margin,''],['Kết luận “không kém hơn đáng kể”',ok?'Đạt':'Chưa đạt','']],
        [['Đo được gì?',tx`Điểm mô hình mới trừ điểm mô hình cũ là $\hat\Delta=${fm(v.delta)}$, sai số chuẩn $${fm(v.se)}$.`],
         ['Lùi về phía bi quan',tx`$\mathrm{LB}=${fm(v.delta)}-1{,}645\times ${fm(v.se)}${eq(lb)}$`],
         ['So với ngưỡng đã chọn từ trước',tx`$${fm(lb)}${ok?'>':tx`\le `}${fm(-v.margin)}$, nên ${ok?'ngay cả ở kịch bản bi quan, mô hình mới vẫn không kém quá mức cho phép.':'ta chưa loại được khả năng mô hình mới kém hơn quá mức cho phép.'}`]],
        '“Chưa thấy khác biệt” có thể chỉ vì bạn đo quá ít. Muốn nói “không kém hơn”, cận dưới phải nằm trên ngưỡng, và ngưỡng phải được chọn trước khi nhìn kết quả.',bars([tx`$\hat\Delta$`,'Cận dưới','Ngưỡng'],[v.delta,lb,-v.margin]));
    }
    case 'cost': {
      const c=v.workers,time=20/c+v.overhead*(c-1)+2;
      return out(time,[['Thời gian chờ',time,'đơn vị giả định'],['Nhanh gấp mấy lần 1 máy',22/time,''],['Tổng thời gian máy phải trả',c*time,''],['Phần phối hợp',v.overhead*(c-1),'']],
        [['Phần chia được',tx`$20/${fm(c)}${eq(20/c)}$`],
         ['Phần không chia được',tx`Phối hợp cộng phần cố định: $${fm(v.overhead)}\times ${fm(c-1)}+2${eq(v.overhead*(c-1)+2)}$`],
         ['Cộng lại rồi so với một máy',tx`$T${eq(time)}$. Một máy mất $22$, nên nhanh gấp $22/T${eq(22/time)}$ lần.`]],
        tx`Thêm máy thì phần chia được nhỏ dần, còn phần phối hợp lớn dần khi $h>0$, nên có một số máy vừa đẹp. Nhìn thêm dòng tổng thời gian máy: có lúc bạn chờ ít hơn một chút mà phải trả nhiều hơn hẳn.`,bars(['Một máy','Đang chọn'],[22,time]));
    }
    case 'risk': {
      const x=v.mix,reward=1+2*x,cost=.5*x,utility=reward-v.penalty*cost,maxX=Math.min(1,2*v.budget);
      return out(cost,[['Reward kỳ vọng',reward,''],['Chi phí kỳ vọng',cost,''],['Mục tiêu sau khi phạt $U$',utility,''],['Có trong ngân sách không',cost<=v.budget?'Có':'Không','']],
        [['Trộn hai policy',tx`Mạo hiểm với xác suất $x=${fm(x)}$, an toàn với xác suất $${fm(1-x)}$.`],
         ['Lấy trung bình hai phía',tx`$\mathbb E[r]=1+2x${eq(reward)}$ và $\mathbb E[c]=0{,}5x${eq(cost)}$`],
         ['Ràng buộc và phạt là hai chuyện',tx`Ngân sách cho phép $x\le ${fm(maxX)}$. Còn mục tiêu có phạt là $U=${fm(reward)}-${fm(v.penalty)}\times ${fm(cost)}${eq(utility)}$, và nó không biết gì về ngân sách $d$.`]],
        tx`$U=1+(2-0{,}5\eta)\,x$, nên khi $\eta<4$ tối ưu $U$ sẽ luôn chọn mạo hiểm, khi $\eta>4$ thì luôn chọn an toàn. Một hệ số phạt cố định khó dừng đúng ở mức ngân sách, vì vậy người ta thường chỉnh $\eta$ dần theo chi phí đo được.`,bars(['Chi phí kỳ vọng','Ngân sách'],[cost,v.budget]));
    }
    case 'average_reward': {
      const total=v.forward+v.back,d1=v.forward/total,gain=3*d1,bias=3/total;
      return out(gain,[['Phần thời gian ở trạng thái 1',d1,''],['Điểm trung bình mỗi bước',gain,'điểm/bước'],['Lợi thế khi khởi đầu ở trạng thái 1',bias,'điểm']],
        [['Lượt ra và lượt vào',tx`Từ 0 sang 1 với xác suất $${fm(v.forward)}$, từ 1 về 0 với xác suất $${fm(v.back)}$.`],
         ['Về lâu dài hai dòng phải bằng nhau',tx`$d_0\,p_{01}=d_1\,p_{10}$, suy ra $d_1=\dfrac{${fm(v.forward)}}{${fm(v.forward)}+${fm(v.back)}}${eq(d1)}$`],
         ['Tính điểm trung bình',tx`$\text{gain}=3d_1${eq(gain)}$. Khởi đầu ở trạng thái 1 thay vì 0 được lợi tổng cộng $3/(p_{01}+p_{10})${eq(bias)}$ điểm.`]],
        'Khởi đầu ở đâu không ảnh hưởng tới điểm trung bình về lâu dài, chỉ để lại một khoản chênh cố định. Hãy thử tăng cả hai xác suất cùng một tỷ lệ: điểm trung bình đứng yên, còn khoản chênh nhỏ lại vì hệ quên nhanh hơn.',bars(['Thời gian ở trạng thái 0','Thời gian ở trạng thái 1'],[1-d1,d1]));
    }
    case 'diffusion': {
      const tokens=['Mô','hình','học','từ','dữ','liệu','có','kiểm'],order=v.mode==='ar'?[0,1,2,3,4,5,6,7]:[3,0,6,1,7,2,5,4],visible=new Set(order.slice(0,v.step));
      return out(+v.step,[['Số vị trí đã lộ',+v.step,'trên 8'],['Câu đang thấy',tokens.map((t,i)=>visible.has(i)?t:'[MASK]').join(' '),''],['Thứ tự lật',order.join(' → '),'']],
        [['Chọn lịch lật',v.mode==='ar'?'Kiểu tự hồi quy: lật lần lượt từ trái sang phải.':'Kiểu lật rải rác: đi theo một lịch cố định, vị trí nào cũng có thể tới trước.'],
         ['Lấy những vị trí đầu tiên của lịch',+v.step?`Sau ${v.step} bước, các vị trí đã lộ là ${[...visible].join(', ')}.`:'Chưa bước nào, chưa vị trí nào lộ.'],
         ['Đọc câu ở thời điểm này',tokens.map((t,i)=>visible.has(i)?t:'[MASK]').join(' ')]],
        'Khi lật rải rác, một chỗ trống có thể nhìn thấy chữ ở cả hai bên, điều mà cách sinh từ trái sang phải không có. Mô hình khuếch tán văn bản thật còn có thể lật nhiều vị trí cùng lúc, và có loại còn che lại chỗ đã lật để sửa.',bars(['Đã lộ','Còn che'],[+v.step,8-v.step]));
    }
    case 'calibration': {
      const p=v.confidence,q=v.accuracy,brier=q*sq(1-p)+(1-q)*sq(p);
      return out(brier,[['Điểm Brier kỳ vọng',brier,''],['Độ lệch giữa tự tin và thực tế $|p-q|$',Math.abs(p-q),''],['Phần không tránh được $q(1-q)$',q*(1-q),'']],
        [['Phạt khi đúng, phạt khi sai',tx`Khi đúng, mức phạt là $(1-p)^2${eq(sq(1-p))}$. Khi sai, mức phạt là $p^2${eq(sq(p))}$.`],
         ['Lấy trung bình theo tỷ lệ đúng thật',tx`$${fm(q)}\times ${fm(sq(1-p))}+${fm(1-q)}\times ${fm(sq(p))}${eq(brier)}$`],
         ['Tách ra hai nguyên nhân',tx`$(p-q)^2+q(1-q)=${fm(sq(p-q))}+${fm(q*(1-q))}${eq(brier)}$. Phần đầu do nói sai mức tự tin, phần sau do bản thân việc này khó đoán.`]],
        'Với cùng một năng lực, điểm Brier thấp nhất khi bạn nói đúng mức chắc chắn của mình, tức $p=q$. Nói quá lên hay khiêm tốn quá đều bị phạt như nhau.',bars(['Phạt vì nói lệch','Phần không tránh được'],[sq(p-q),q*(1-q)]));
    }
    case 'bestofn': {
      const c=v.coverage,p=v.success,k=+v.k,single=c*p,pass=c*(1-(1-p)**k);
      return out(pass,[['Thử một lần, pass@1',single,''],['Thử nhiều lần, pass@k',pass,''],['Mức trần $c$',c,''],['Số lần thử $k$',k,'']],
        [['Chia prompt thành hai nhóm',tx`Phần $${fm(c)}$ là giải được. Phần $${fm(1-c)}$ còn lại thử mãi cũng sai.`],
         ['Trong nhóm giải được, tính ngược từ khả năng trượt hết',tx`Trượt cả $${fm(k)}$ lần có xác suất $${fm(1-p)}^{${k}}${eq((1-p)**k)}$, nên đúng ít nhất một lần có xác suất $1-(1-p)^{k}${eq(1-(1-p)**k)}$.`],
         ['Tính trung bình trên mọi prompt',tx`$\text{pass@}k\approx ${fm(c)}\times ${fm(1-(1-p)**k)}\approx ${fm(pass)}$`]],
        'Những lần thử đầu giúp nhiều nhất, sau đó đường cong bẹt dần vào mức trần. Khi đã sát trần, thử thêm là vô ích; phải làm cho mô hình giải được loại prompt mới. Ngoài đời các lần thử thường giống nhau, nên thử thêm còn kém lợi hơn ở đây.',bars(['Pass@1','Pass@k','Mức trần'],[single,pass,c]));
    }
    case 'speculation': {
      const p=[v.p,1-v.p],q=[v.q,1-v.q],mass=p.map((x,i)=>Math.min(x,q[i])),accept=sum(mass),rej=1-accept,res=rej>1e-12?p.map((x,i)=>(x-mass[i])/rej):null,recon=p.map((_,i)=>mass[i]+(res?rej*res[i]:0));
      return out(accept,[['Xác suất chấp nhận',accept,''],['Nếu từ chối, chọn A với xác suất',res?res[0]:'Không bao giờ từ chối',''],['A ở đầu ra cuối cùng',recon[0],''],['A theo mô hình đích',p[0],'']],
        [['Chấp nhận từng token với xác suất nào?',tx`Token $i$ được nhận với xác suất $\min(1,\,p_i/q_i)$. Phần xác suất đi qua cửa này là $\min(p_i,q_i)$, tức $${vec(mass)}$ cho A và B.`],
         ['Cộng lại',tx`$\sum_i\min(p_i,q_i)${eq(accept)}$`],
         ['Bù phần còn thiếu khi từ chối',res?tx`Khi từ chối, ta lấy mẫu theo phần dương của $p-q$. Phần đã nhận cộng phần bù cho $${vec(recon)}$, đúng bằng $p$.`:'Hai mô hình giống hệt nhau nên luôn chấp nhận, không cần bù.']],
        'Mô hình nháp kém đến đâu thì đầu ra vẫn đúng phân phối của mô hình đích, bạn không mất chất lượng. Nháp kém chỉ làm tỷ lệ chấp nhận tụt, và khi đó cũng chẳng nhanh hơn được bao nhiêu.',bars(['A ở đầu ra','A theo đích','Chấp nhận'],[recon[0],p[0],accept]));
    }
    case 'search': {
      const A=v.root*v.a,B=(1-v.root)*v.b,global=Math.max(A,B),greedy=v.root>=.5?A:B;
      return out(global,[['Câu tốt nhất',global,''],['Câu mà greedy chọn',greedy,''],['Xác suất câu AA',A,''],['Xác suất câu BB',B,'']],
        [['Greedy nhìn token đầu',tx`$P(A)=${fm(v.root)}$ và $P(B)=${fm(1-v.root)}$, nên greedy chọn ${v.root>=.5?'A':'B'}.`],
         ['Nhưng còn token sau',tx`Sau A, tiếp tục A có xác suất $${fm(v.a)}$. Sau B, tiếp tục B có xác suất $${fm(v.b)}$.`],
         ['So xác suất cả câu',tx`$P(AA)=${fm(v.root)}\times ${fm(v.a)}${eq(A)}$ và $P(BB)=${fm(1-v.root)}\times ${fm(v.b)}${eq(B)}$. Câu tốt nhất đạt $${fm(global)}$.`]],
        global-greedy>1e-12?'Greedy đã thua: nó chọn token đầu có xác suất cao hơn, rồi mới phát hiện phía sau không có đường nào chắc chắn. Beam search giữ lại vài nhánh chính là để tránh chuyện này.':'Ở cấu hình này greedy vẫn tìm ra câu tốt nhất. Hạ xác suất đi tiếp sau A và nâng xác suất đi tiếp sau B, bạn sẽ thấy lúc nó bắt đầu thua.',bars(['AA','BB','Greedy','Tốt nhất'],[A,B,greedy,global]));
    }
    case 'kmeans': {
      const pts=[0,2,8,10],centers=[v.a,v.b],assign=pts.map(x=>sq(x-centers[0])<=sq(x-centers[1])?0:1),next=centers.map((c,k)=>{const xs=pts.filter((_,i)=>assign[i]===k);return xs.length?sum(xs)/xs.length:c;}),before=sum(pts.map((x,i)=>sq(x-centers[assign[i]]))),after=sum(pts.map((x,i)=>sq(x-next[assign[i]])));
      const group=k=>pts.filter((_,i)=>assign[i]===k),list=k=>group(k).length?'gồm '+group(k).join(', '):'không có điểm nào';
      return out(after,[['Tổng bình phương trước khi dời tâm',before,''],['Tổng bình phương sau khi dời tâm',after,''],['Hai tâm mới',next.map(f).join('; '),''],['Cụm của các điểm 0, 2, 8, 10',assign.join(', '),'']],
        [['Mỗi điểm theo tâm gần nhất',`Cụm 0 ${list(0)}. Cụm 1 ${list(1)}.`],
         ['Mỗi tâm dời về trung bình của cụm',tx`Tâm 0 từ $${fm(centers[0])}$ tới $${fm(next[0])}$, tâm 1 từ $${fm(centers[1])}$ tới $${fm(next[1])}$.${group(0).length&&group(1).length?'':' Tâm của cụm rỗng đứng yên.'}`],
         ['Cộng bình phương khoảng cách',tx`Trước khi dời: $${fm(before)}$. Sau khi dời: $${fm(after)}$.`]],
        'Trung bình là điểm có tổng bình phương khoảng cách nhỏ nhất, nên dời tâm về đó không bao giờ làm kết quả xấu đi. Nhưng cách chia cụm phụ thuộc vào chỗ đặt tâm lúc đầu, bạn hãy thử vài vị trí khác.',bars(['Trước khi dời','Sau khi dời'],[before,after]));
    }
    case 'em': {
      const d1=exp(-.5*sq(v.x+1)),d2=exp(-.5*sq(v.x-1)),r=v.weight*d1/(v.weight*d1+(1-v.weight)*d2);
      return out(r,[['Phần trách nhiệm của cụm 1, tâm $-1$',r,''],['Phần trách nhiệm của cụm 2, tâm $+1$',1-r,'']],
        [['Điểm cách mỗi tâm bao xa?',tx`$e^{-(x+1)^2/2}${eq(d1)}$ và $e^{-(x-1)^2/2}${eq(d2)}$. Hệ số chung $1/\sqrt{2\pi}$ bỏ đi được vì cả hai cụm đều có.`],
         ['Nhân với tỷ trọng của cụm',tx`Cụm 1: $${fm(v.weight)}\times ${fm(d1)}${eq(v.weight*d1)}$. Cụm 2: $${fm(1-v.weight)}\times ${fm(d2)}${eq((1-v.weight)*d2)}$.`],
         ['Chia cho tổng',tx`$r_1=\dfrac{${fm(v.weight*d1)}}{${fm(v.weight*d1)}+${fm((1-v.weight)*d2)}}\approx ${fm(r)}$`]],
        'K-means buộc mỗi điểm thuộc đúng một cụm, còn ở đây điểm được chia phần cho cả hai. Một cụm đông hơn có thể giành được điểm nằm hơi nghiêng về phía cụm kia.',bars(['Cụm 1','Cụm 2'],[r,1-r]));
    }
    case 'hmm': {
      const em=[v.emit0,v.emit1],paths=[];
      for(let i=0;i<2;i++) for(let j=0;j<2;j++) paths.push({label:''+i+j,value:.5*em[i]*(i===j?v.stay:1-v.stay)*(1-em[j])});
      const likelihood=sum(paths.map(x=>x.value)),post=(paths[1].value+paths[3].value)/likelihood,best=paths.reduce((a,b)=>b.value>a.value?b:a);
      const arrow=label=>label[0]+' → '+label[1];
      // Floating-point noise must not pick a winner between equally likely paths.
      const top=paths.filter(x=>best.value-x.value<1e-12).map(x=>arrow(x.label)).join(' và ');
      return out(post,[['Trạng thái cuối là 1',post,''],['Xác suất thấy A rồi B',likelihood,''],['Đường có xác suất cao nhất',top,'']],
        [['Tính xác suất từng đường',tx`Mỗi đường là tích của bốn phần: $\tfrac12\times P(A\mid s_1)\times P(s_2\mid s_1)\times P(B\mid s_2)$. Ví dụ đường 0 → 1 có $${fm(.5)}\times ${fm(em[0])}\times ${fm(1-v.stay)}\times ${fm(1-em[1])}${eq(paths[1].value)}$.`],
         ['Cộng cả bốn đường',tx`$P(A,B)${eq(likelihood)}$`],
         ['Cộng các đường kết thúc ở 1 rồi chia',tx`$\dfrac{${fm(paths[1].value)}+${fm(paths[3].value)}}{${fm(likelihood)}}\approx ${fm(post)}$. Còn nếu chọn riêng một đường, mạnh nhất là ${top}${top.includes('và')?', hai đường ngang nhau':''}.`]],
        'Hai câu hỏi khác nhau: “lúc này đang ở đâu?” thì cộng mọi đường dẫn tới đó, “cả quãng đường nào hợp lý nhất?” thì chọn đúng một đường (thuật toán Viterbi). Câu trả lời có thể không khớp nhau.',paths.map(x=>({label:'Đường '+arrow(x.label),value:x.value})));
    }
    case 'bpe': {
      let words=[{tokens:['a','b','a','b'],count:2},{tokens:['a','b','a'],count:1},{tokens:['b','a','b'],count:1}],trace=[];
      for(let n=0;n<v.merges;n++) {
        const counts=new Map();
        for(const w of words) for(let i=0;i<w.tokens.length-1;i++){const k=JSON.stringify(w.tokens.slice(i,i+2));counts.set(k,(counts.get(k)||0)+w.count);}
        const ranked=[...counts].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0)); if(!ranked.length)break;
        const [pairKey,count]=ranked[0],pair=JSON.parse(pairKey);trace.push([`Lần gộp ${n+1}`,`Cặp “${pair[0]}” và “${pair[1]}” gặp nhiều nhất, ${count} lần, nên gộp thành “${pair.join('')}”.`]);
        words=words.map(w=>{const ts=[];for(let i=0;i<w.tokens.length;i++){if(i+1<w.tokens.length&&w.tokens[i]===pair[0]&&w.tokens[i+1]===pair[1]){ts.push(pair.join(''));i++;}else ts.push(w.tokens[i]);}return {...w,tokens:ts};});
      }
      const total=sum(words.map(w=>w.count*w.tokens.length));
      return out(total,[['Tổng số token của kho chữ',total,''],['Số lần gộp đã làm',trace.length,''],['Kho chữ lúc này',words.map(w=>w.tokens.join(' | ')+' (×'+w.count+')').join('; '),'']],
        [['Bắt đầu từ từng chữ cái',tx`“abab” 2 lần, “aba” 1 lần, “bab” 1 lần: $2\times 4+3+3=14$ token.`],...trace,['Đếm lại cả kho chữ',tx`Số lần xuất hiện nhân số token của từng từ: $${words.map(w=>w.count+tx`\times `+w.tokens.length).join('+')}=${fm(total)}$`]],
        'BPE rút ngắn những gì hay lặp lại, nên từ phổ biến thành một token còn từ hiếm vẫn bị xé vụn. Thứ tự các lần gộp chính là thứ tokenizer ghi nhớ để tách chữ mới về sau.',bars(['Ban đầu','Sau khi gộp'],[14,total]));
    }
    case 'unicode': {
      const raw={composed:'é',decomposed:'e\u0301',emoji:'👩‍💻'}[v.text],txt=v.norm==='none'?raw:raw.normalize(v.norm),bytes=new TextEncoder().encode(txt).length,cps=Array.from(txt);
      const codes=s=>Array.from(s).map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ');
      return out(bytes,[['Số byte UTF-8',bytes,''],['Số mã ký tự Unicode',cps.length,''],['Số đơn vị UTF-16',txt.length,''],['Chuỗi sau khi chuẩn hóa',txt,'']],
        [['Mổ chuỗi ra từng mã',`Bên trong chuỗi mẫu là ${codes(raw)}.`],
         ['Chuẩn hóa',v.norm==='none'?'Bạn chọn giữ nguyên nên các mã không đổi.':raw===txt?`Qua ${v.norm} chuỗi không đổi, vẫn là ${codes(txt)}.`:`Qua ${v.norm} chuỗi thành ${codes(txt)}.`],
         ['Đếm byte UTF-8',tx`Từng mã chiếm $${cps.map(c=>new TextEncoder().encode(c).length).join('+')}${cps.length>1?'='+bytes:''}$ byte.`]],
        'Mắt bạn thấy một ký tự, máy có thể lưu một, hai hay ba mã. Hai chuỗi trông y hệt vẫn bị coi là khác nhau nếu chưa chuẩn hóa, và tokenizer sẽ cắt chúng thành các token khác nhau.',bars(['Byte UTF-8','Mã ký tự','Đơn vị UTF-16'],[bytes,cps.length,txt.length]));
    }
    case 'density': {
      const hx=.5*log(2*Math.PI*Math.E*sq(v.sigma)),hy=hx+log(v.scale),kl=.5*(sq(v.sigma)-1-log(sq(v.sigma)));
      return out(hy,[['$h(X)$',hx,'nat'],['$h(cX)$',hy,'nat'],[tx`KL so với $\mathcal N(0,1)$`,kl,'nat']],
        [['Entropy vi phân của phân phối chuẩn',tx`$h(X)=\tfrac12\ln(2\pi e\sigma^2)${eq(hx)}$`],
         ['Đổi đơn vị',tx`$h(cX)=h(X)+\ln c\approx ${fm(hx)}+${fp(log(v.scale))}\approx ${fm(hy)}$`],
         ['KL có đổi không?',tx`$${kl2(tx`\mathcal N(0,\sigma^2)`,tx`\mathcal N(0,1)`)}=\tfrac12(\sigma^2-1-\ln\sigma^2)${eq(kl)}$. Nhân cả hai phân phối với cùng $c$, con số này giữ nguyên.`]],
        'Đo bằng mét hay xăng-ti-mét thì sự vật vẫn thế, vậy mà entropy vi phân lại khác, thậm chí âm. Nó chỉ có nghĩa khi so trong cùng đơn vị. KL so hai phân phối với nhau nên không bị ảnh hưởng.',bars(['$h(X)$','$h(cX)$'],[hx,hy]));
    }
    case 'policy_gradient': {
      const p=v.p,b=v.baseline,term1=p*(1-b)*(1-p),term0=(1-p)*(-b)*(-p),full=term1+term0,selected=v.mask==='all'?full:term1;
      return out(selected,[['Gradient kỳ vọng khi giữ mọi mẫu',full,''],['Gradient kỳ vọng khi đã lọc',selected,''],['Gradient đúng $p(1-p)$',p*(1-p),'']],
        [['Mỗi hành động đẩy logit theo hướng nào?',tx`Chọn 1 thì $\dfrac{\partial\log\pi}{\partial z}=1-p${eq(1-p)}$, chọn 0 thì được $-p=${fm(-p)}$.`],
         ['Phần đóng góp của từng hành động',tx`Hành động 1: $p\,(1-b)(1-p)${eq(term1)}$. Hành động 0: $(1-p)(-b)(-p)${eq(term0)}$.`],
         ['Cộng những phần được giữ',v.mask==='all'?tx`Cộng cả hai: $${fm(term1)}+${fp(term0)}${eq(full)}$. Mọi chỗ có $b$ đã triệt tiêu.`:tx`Chỉ còn hành động 1: $${fm(selected)}$. Phần của hành động 0 bị vứt đi nên $b$ không triệt tiêu được nữa.`]],
        'Kéo $b$ khi giữ mọi mẫu, kết quả đứng yên. Bật bộ lọc rồi kéo lại, kết quả chạy theo $b$. Baseline vô hại nhờ hai phần bù cho nhau, nên lọc mẫu theo kết quả là phá mất sự bù trừ đó.',bars(['Hành động 1','Hành động 0','Tổng giữ lại'],[term1,term0,selected]));
    }
    case 'shaping': {
      const r0=1+.9*v.middle-v.start,r1=2+.9*v.terminal-v.middle,G=r0+.9*r1;
      return out(G,[['Reward bước 1 sau khi cộng',r0,''],['Reward bước 2 sau khi cộng',r1,''],["Return mới $G'$",G,''],['Return gốc $G$',2.8,'']],
        [['Cộng thưởng thêm vào từng bước',tx`$r_0'=1+0{,}9\times ${fp(v.middle)}-${fp(v.start)}${eq(r0)}$ và $r_1'=2+0{,}9\times ${fp(v.terminal)}-${fp(v.middle)}${eq(r1)}$`],
         ['Cộng thành return',tx`$G'=r_0'+0{,}9\,r_1'${eq(G)}$`],
         ['Xem phần nào còn lại',tx`Phần thế năng ở giữa đường bị trừ hết, chỉ còn hai đầu: $G'=2{,}8-${fp(v.start)}+0{,}81\times ${fp(v.terminal)}${eq(G)}$`]],
        tx`Kéo thế năng ở giữa đường, $G'$ không hề đổi: thưởng ở bước này bị đòi lại ở bước sau. Phần $\Phi_0$ thì giống nhau cho mọi đường đi từ cùng điểm xuất phát, nên không làm đổi lựa chọn. Chỉ thế năng ở cuối đường là đáng lo.`,bars(['Return gốc','Return mới'],[2.8,G]));
    }
    case 'doubleq': {
      const idx=v.gap>=0?0:1,target=[v.a,v.b],double=.9*target[idx],vanilla=.9*Math.max(...target);
      return out(double,[['Hành động mạng online chọn',idx,''],['Mục tiêu Double DQN',double,''],['Mục tiêu DQN thường',vanilla,'']],
        [['Mạng online chọn hành động',tx`Điểm của nó là $${vec([v.gap,0])}$, cao nhất ở hành động ${idx}.`],
         ['Mạng target chấm hành động đó',tx`Điểm của nó là $${vec(target)}$, nên hành động ${idx} được $${fm(target[idx])}$.`],
         ['Nhân chiết khấu và so hai cách',tx`Double DQN: $0{,}9\times ${fp(target[idx])}${eq(double)}$. DQN thường lấy luôn số lớn nhất: $0{,}9\times ${fp(Math.max(...target))}${eq(vanilla)}$.`]],
        'Lấy số lớn nhất trong các ước lượng có nhiễu thì hay vớ phải con số bị thổi phồng. Để một mạng chọn, mạng kia chấm, con số may mắn ở bên này khó được bên kia xác nhận. Vì thế mục tiêu Double DQN không bao giờ cao hơn cách thường.',bars(['Double DQN','DQN thường'],[double,vanilla]));
    }
    case 'interaction': {
      const ab=70+v.interaction,diff=ab-50-60+40;
      return out(diff,[['Bản gốc',40,'điểm giả định'],['Chỉ thêm A',50,'điểm giả định'],['Chỉ thêm B',60,'điểm giả định'],['Thêm cả A và B',ab,'điểm giả định'],['Phần tương tác',diff,'điểm']],
        [['Chạy đủ bốn cấu hình',tx`$S_0=40$, $S_A=50$, $S_B=60$ và $S_{AB}=70+\delta=${fm(ab)}$`],
         ['A giúp được bao nhiêu?',tx`Khi chưa có B: $50-40=10$. Khi đã có B: $${fm(ab)}-60=${fm(ab-60)}$.`],
         ['Lấy hiệu của hai hiệu',tx`$${fm(ab)}-50-60+40=${fm(diff)}$`]],
        'Nếu hai cải tiến cộng dồn hoàn hảo, thêm cả hai phải được 70. Lệch khỏi 70 bao nhiêu là phần tương tác bấy nhiêu. Chỉ báo cáo bản gốc và bản đầy đủ thì người đọc không thể biết phần nào đến từ đâu.',bars(['Gốc','A','B','A và B'],[40,50,60,ab]));
    }
    case 'numerics': {
      const logits=[v.shift,v.shift+v.d,v.shift-1],ps=softmax(logits),es=logits.map(exp),naive=es[1]/sum(es),m=Math.max(...logits),lse=m+log(sum(logits.map(x=>exp(x-m))));
      const overflow=!Number.isFinite(sum(es));
      return out(ps[1],[['$p(B)$ tính cách ổn định',ps[1],''],['$p(B)$ tính thẳng',Number.isFinite(naive)?naive:'NaN do tràn số',''],[tx`$\log\sum_i e^{z_i}$ tính cách ổn định`,lse,'']],
        [['Ba logit',tx`$z=${vec(logits)}$`],
         ['Tính thẳng',!overflow?tx`$\dfrac{e^{z_B}}{\sum_i e^{z_i}}${eq(naive)}$, vẫn còn đúng vì chưa số nào tràn.`:Number.isFinite(naive)?tx`Tổng $\sum_i e^{z_i}$ đã tràn thành $\infty$, nên phép chia cho ra $0$. Máy không báo lỗi, nhưng con số này sai.`:tx`Phép mũ tràn thành $\infty$, và $\infty/\infty$ cho ra NaN.`],
         ['Trừ số lớn nhất trước',tx`Lúc này mọi $e^{z_i-\max z}$ đều không quá $1$, nên không thể tràn. Kết quả: $p(B)${eq(ps[1])}$.`]],
        'Cộng cùng một lượng vào mọi logit không đổi xác suất, nên trừ đi số lớn nhất là miễn phí. Kéo lượng cộng chung lên 1000 để thấy cách tính thẳng hỏng, còn cách ổn định vẫn ra đúng số cũ.',bars(['A','B','C'],ps));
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
// True when the five printed decimals are the whole value, so "=" is honest.
function courseLabExact(x) {
  return !Number.isFinite(x)||Math.abs(x)<1e-10||Math.abs(x*1e5-Math.round(x*1e5))<1e-6*Math.max(1,Math.abs(x));
}
// A number for use inside $...$: decimal comma as {,}, thin-space thousands, powers of ten for tiny or huge values.
function courseLabMath(x) {
  if(typeof x !== 'number') return '\\text{'+String(x)+'}';
  if(!Number.isFinite(x)) return Number.isNaN(x)?'\\text{NaN}':(x<0?'-':'')+'\\infty';
  if(Math.abs(x)<1e-10) return '0';
  const plain=(value,digits)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(value).replace(/,/g,'\\,').replace('.','{,}');
  if(Math.abs(x)>=5e-6&&Math.abs(x)<1e12) return plain(x,5);
  const [mantissa,power]=x.toExponential(2).split('e'),factor=plain(Number(mantissa),2);
  return (factor==='1'?'':factor==='-1'?'-':factor+'\\times ')+'10^{'+Number(power)+'}';
}

const COURSE_LAB_STATE = new Map();
function courseLabEscape(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
// Optional math after a plain label; a comma keeps "hành động 1, q₁" readable.
function courseLabSymbol(c) {
  return c.symbol?(/[0-9A-Z]$/.test(c.label)?', ':' ')+courseLabEscape(c.symbol):'';
}
function courseLabHTML(block) {
  const spec=COURSE_LABS_V5.models[block.model];
  if(!spec) throw new Error('Missing interaction spec: '+block.model);
  const e=courseLabEscape;
  return `<section class="clab" data-clab="${e(block.id)}" data-model="${e(block.model)}" aria-labelledby="${e(block.id)}-title">
    <p class="clab-kicker">Đoán trước, thử, rồi tự giải thích</p>
    <h3 id="${e(block.id)}-title">${e(spec.title)}</h3><p class="clab-lens">${block.lens||''}</p>
    <div class="clab-mount"></div>
    <details class="clab-scope"><summary>Ví dụ này chưa nói tới điều gì?</summary><p>${e(spec.limit)}</p><p>Các con số được tính ngay trên máy bạn từ ví dụ thu nhỏ này. Bạn cứ thử thoải mái, điểm quiz và tiến độ học không bị ảnh hưởng.</p></details>
  </section>`;
}
function courseLabChart(items) {
  if(!items.length) return '';
  const e=courseLabEscape,lo=Math.min(0,...items.map(x=>x.value)),hi=Math.max(0,...items.map(x=>x.value)),span=hi-lo||1,zero=-lo/span*100;
  return `<div class="clab-chart" role="group" aria-label="Biểu đồ so sánh các kết quả">${items.map(item=>{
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
        if(c.type==='select') return `<div class="clab-control"><label for="${e(cid)}">${e(c.label)}${courseLabSymbol(c)}</label><select id="${e(cid)}" data-control="${e(c.key)}">${c.options.map(o=>`<option value="${e(o.value)}">${e(o.label)}</option>`).join('')}</select></div>`;
        return `<div class="clab-control"><label for="${e(cid)}">${e(c.label)}${courseLabSymbol(c)}${c.symbol?' =':''} <output for="${e(cid)}" data-value="${e(c.key)}"></output></label><input id="${e(cid)}" data-control="${e(c.key)}" type="range" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
      }).join('')}</div>
      <form class="clab-predict"><label for="${e(id)}-guess">${e(spec.question)}</label><div><input id="${e(id)}-guess" type="text" inputmode="decimal" autocomplete="off" placeholder="Nhập một con số" aria-describedby="${e(id)}-hint"><button type="submit">Kiểm tra</button></div><small id="${e(id)}-hint">Ví dụ: 0,25. Lệch chừng 1% vẫn tính là đúng. Chưa đoán được thì bạn vẫn xem lời giải được.</small></form>
      <p class="clab-feedback" role="status" aria-live="polite"></p>
      <div class="clab-actions"><button type="button" data-action="reveal">Xem kết quả và lời giải</button><button type="button" data-action="pin">Ghim cấu hình A</button><button type="button" data-action="hide">Ẩn kết quả để đoán lại</button></div>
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
      mount.querySelector('.clab-pin-note').textContent=state.pin?'Đã ghim A. Giờ đổi một thanh kéo rồi so hai cột. Bấm “Đặt lại” để bỏ ghim.':'Mẹo: ghim cấu hình A, rồi mỗi lần chỉ đổi một thứ. Như vậy bạn biết chắc cái gì làm kết quả thay đổi.';
      results.hidden=!state.revealed;
      if(!state.revealed) {results.innerHTML='';return;}
      const pinned=state.pin?courseLabCompute(key,state.pin):null;
      results.innerHTML=`<div class="clab-table-wrap"><table><caption>${pinned?'Cấu hình A và cấu hình hiện tại':'Kết quả với các giá trị bạn đang chọn'}</caption><thead><tr><th scope="col">Đại lượng</th>${pinned?'<th scope="col">A đã ghim</th>':''}<th scope="col">Hiện tại</th>${pinned?'<th scope="col">Thay đổi</th>':''}</tr></thead><tbody>${result.rows.map((r,i)=>{
        const a=pinned?.rows[i]?.[1],delta=typeof a==='number'&&typeof r[1]==='number'?f(r[1]-a):'—';
        return `<tr><th scope="row">${e(r[0])}${r[2]?` <small>(${e(r[2])})</small>`:''}</th>${pinned?`<td>${e(f(a))}</td>`:''}<td>${e(f(r[1]))}</td>${pinned?`<td>${e(delta)}</td>`:''}</tr>`;
      }).join('')}</tbody></table></div>${courseLabChart(result.chart)}
      <h4>Đi từng bước</h4><ol class="clab-steps">${result.steps.slice(0,state.steps).map(s=>`<li><strong>${e(s[0])}</strong><p>${e(s[1])}</p></li>`).join('')}</ol>
      <div class="clab-step-actions"><button type="button" data-step="next" ${state.steps>=result.steps.length?'disabled':''}>Bước tiếp (${Math.min(state.steps,result.steps.length)}/${result.steps.length})</button><button type="button" data-step="all" ${state.steps>=result.steps.length?'disabled':''}>Xem hết các bước</button></div>
      <p class="clab-explanation">${e(result.explanation)}</p><p class="clab-reflect">Trước khi đọc tiếp, bạn thử nói thành lời: kéo thanh này thì kết quả đi lên hay xuống, và vì sao? Sau đó kéo hẳn về hai đầu xem có đúng như bạn nghĩ không.</p>`;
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
      if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(Number(raw))){state.feedback='Ô này chỉ nhận một con số, ví dụ 0,25, không kèm dấu % hay đơn vị.';feedback.textContent=state.feedback;guess.focus();return;}
      const target=courseLabCompute(key,state.values).target,close=Math.abs(Number(raw)-target)<=Math.max(.005,Math.abs(target)*.01);
      state.revealed=true;state.steps=1;
      state.feedback=close?`Đúng rồi, kết quả là ${f(target)}. Mở từng bước bên dưới xem bạn có đi cùng đường không.`:`Chưa khớp: kết quả là ${f(target)}. Mở từng bước bên dưới để tìm chỗ khác với cách bạn nghĩ.`;
      updateResults();
    });
    mount.querySelector('[data-action="reveal"]').addEventListener('click',()=>{state.revealed=true;updateResults();});
    mount.querySelector('[data-action="hide"]').addEventListener('click',()=>{state.revealed=false;state.steps=1;state.guess='';state.feedback='';syncControls();updateResults();guess.focus();});
    mount.querySelector('[data-action="pin"]').addEventListener('click',()=>{state.pin={...state.values};state.feedback='Đã ghim cấu hình A.';updateResults();});
    mount.querySelector('[data-action="reset"]').addEventListener('click',()=>{Object.assign(state,{values:defaults(),revealed:false,steps:1,guess:'',feedback:'',pin:null});syncControls();updateResults();});
    syncControls();updateResults();
  });
}
