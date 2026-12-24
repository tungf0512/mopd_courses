"""Hand calculations with fresh numbers, so a review tests the method and not a remembered answer.

Every drill yields a few versions: (question, right, [three results of a specific slip], explanation).
A slip is (result, one sentence that tells the learner what went wrong).
"""

import math


def n(value, digits=3):
    """Vietnamese decimal comma, without trailing zeros. Goes inside $…$."""
    text = f'{value:.{digits}f}'
    text = text.rstrip('0').rstrip('.') if '.' in text else text
    return ('0' if text in ('-0', '') else text).replace('.', '{,}')


def m(value, digits=3):
    return f'${n(value, digits)}$'


def percent(value):
    return n(value * 100).replace('{,}', ',') + '%'


def standard_error(s, k):
    root = math.sqrt(k)
    return (f'Một phép đo có độ lệch chuẩn ${s}$. Bạn lấy trung bình ${k}$ lần đo độc lập. Sai số chuẩn của trung bình là bao nhiêu?',
            m(s / root), [(m(s / k), f'Bạn đã chia cho $n={k}$. Độ lệch chuẩn chỉ giảm theo $\\sqrt n={n(root)}$.'),
             (m(s), f'Đây vẫn là độ lệch chuẩn của một lần đo. Trung bình của ${k}$ lần dao động ít hơn, nên phải chia cho $\\sqrt{{{k}}}$.'),
             (m(s * root), 'Bạn đã nhân với căn thay vì chia. Trung bình của nhiều lần đo phải ổn định hơn một lần đo, không thể dao động mạnh hơn.')],
            f'Sai số chuẩn là $\\sigma/\\sqrt n={s}/{n(root)}={n(s / root)}$. Chia thẳng cho $n$ là nhầm: phương sai mới giảm theo $n$, còn độ lệch chuẩn giảm theo $\\sqrt n$.')


def bayes(prior, hit, false):
    right = prior * hit / (prior * hit + (1 - prior) * false)
    return (f'Lỗi xuất hiện ở {percent(prior)} số máy. Bộ kiểm tra báo động ở {percent(hit)} máy có lỗi, và báo nhầm ở {percent(false)} máy tốt. Một máy vừa bị báo động. Xác suất nó có lỗi thật là bao nhiêu?',
            m(right, 2), [(m(hit, 2), 'Đây là xác suất báo động khi máy có lỗi. Đề hỏi chiều ngược lại: đã báo động rồi thì máy có lỗi không.'),
             (m(prior * hit, 3), 'Đây là xác suất một máy vừa có lỗi vừa bị báo động. Bạn chưa chia cho tổng xác suất bị báo động, gồm cả báo nhầm.'),
             (m(1 - false, 2), 'Đây là tỉ lệ máy tốt không bị báo nhầm. Nó chỉ nói về máy tốt, và chưa dùng tới việc lỗi hiếm tới đâu.')],
            f'Có lỗi và báo động: ${n(prior)}\\times{n(hit)}={n(prior * hit, 4)}$. Tốt mà báo động: ${n(1 - prior)}\\times{n(false)}={n((1 - prior) * false, 4)}$. Chia phần đầu cho tổng được {m(right, 2)}. Trả lời {m(hit, 2)} là lẫn "báo động khi có lỗi" với "có lỗi khi báo động".')


def importance_weight(p, q, f):
    return (f'Bạn muốn trung bình của $f$ theo $p$ nhưng lại lấy mẫu từ $q$. Mẫu vừa rút có $p(x)={n(p)}$, $q(x)={n(q)}$ và $f(x)={f}$. Nó đóng góp giá trị nào vào trung bình?',
            m(f * p / q), [(m(f * q / p), f'Bạn đã lật trọng số thành $q/p$. Ở đây $q$ rút mẫu này {"thưa" if q < p else "dày"} hơn $p$ muốn, nên nó phải được đếm {"nặng lên" if q < p else "nhẹ đi"}.'),
             (m(f), 'Bạn để trọng số bằng 1, như thể mẫu được rút từ $p$. Mẫu này đến từ $q$, nên phải nhân thêm $p/q$.'),
             (m(f * p), 'Bạn mới nhân với $p(x)$ mà chưa chia cho $q(x)$. Việc rút mẫu đã tự đưa $q$ vào trung bình, nên phải chia để khử nó.')],
            f'Trọng số là $p/q={n(p / q)}$, nên đóng góp là ${n(p / q)}\\times{f}={n(f * p / q)}$. Lật thành $q/p$ là lỗi hay gặp: mẫu mà $q$ rút quá thường xuyên phải được đếm nhẹ đi.')


def dot_product(a, b, c, d):
    return (f'Cho $u=({a},\\,{b})$ và $v=({c},\\,{d})$. Tích vô hướng $u\\cdot v$ bằng bao nhiêu?',
            m(a * c + b * d), [(m(a * d + b * c), 'Bạn đã nhân chéo: số đầu của $u$ với số sau của $v$ và ngược lại. Phải nhân hai số ở cùng vị trí.'),
             (m((a + b) * (c + d)), 'Bạn đã cộng trong từng vector rồi mới nhân. Làm vậy sẽ kéo theo các tích chéo, thứ không có trong tích vô hướng.'),
             (m(a * c - b * d), 'Hai tích của bạn đều đúng, nhưng bạn đã trừ chúng cho nhau. Tích vô hướng cộng các tích lại.')],
            f'Nhân từng cặp cùng vị trí rồi cộng: ${a}\\times({c})+{b}\\times({d})={a * c + b * d}$. Nhân chéo vị trí ra ${a * d + b * c}$, đó là một phép tính khác.')


def softmax_gradient(p):
    return (f'Mô hình cho lớp đúng xác suất ${n(p)}$. Đạo hàm của cross-entropy theo logit của lớp đúng là bao nhiêu?',
            m(p - 1), [(m(1 - p), 'Bạn có đúng độ lớn nhưng ngược dấu: đây là $y-p$. Với dấu dương, gradient descent sẽ hạ logit của lớp đúng.'),
             (m(p), 'Bạn quên trừ nhãn. Công thức là $p-y$, và ở lớp đúng thì $y=1$. Chỉ ở các lớp sai đạo hàm mới bằng chính xác suất.'),
             (m(-1 / p, 2), 'Đây là đạo hàm theo xác suất $p$. Muốn có đạo hàm theo logit, bạn còn phải nhân với $p(1-p)$, phần đi qua softmax.')],
            f'Đạo hàm theo logit là $p-y={n(p)}-1={n(p - 1)}$. Dấu âm nghĩa là đi ngược gradient sẽ tăng logit này. Còn ${n(-1 / p, 2)}$ là đạo hàm theo xác suất, chưa đi qua softmax.')


def token_loss(p):
    return (f'Tại một vị trí, mô hình cho token đúng xác suất ${n(p)}$. Loss ở đó là bao nhiêu, dùng log tự nhiên?',
            m(-math.log(p)), [(m(1 - p), 'Bạn đã lấy $1-p$, tức xác suất dành cho các token khác. Cross-entropy dùng $-\\ln p$, phạt nặng hơn nhiều khi $p$ gần 0.'),
             (m(math.log(p)), 'Bạn quên dấu trừ. Log của một số nhỏ hơn 1 là số âm, còn loss ở đây không thể âm.'),
             (m(-math.log2(p)), 'Bạn đã dùng log cơ số 2 nên kết quả tính bằng bit. Đề yêu cầu log tự nhiên, tức là nat.')],
            f'$-\\ln({n(p)})={n(-math.log(p))}$ nat. Quên dấu trừ thì loss thành số âm. Còn ${n(-math.log2(p))}$ là cùng đại lượng ấy đo bằng bit.')


def kl_binary(p, q):
    def kl(a, b):
        return a * math.log(a / b) + (1 - a) * math.log((1 - a) / (1 - b))
    return (f'$P=({n(p)};\\,{n(1 - p)})$ và $Q=({n(q)};\\,{n(1 - q)})$. $\\mathrm{{KL}}(P\\,\\|\\,Q)$ bằng bao nhiêu nat?',
            m(kl(p, q)), [(m(kl(q, p)), 'Bạn đã tính $\\mathrm{KL}(Q\\,\\|\\,P)$. Ở đây trung bình phải lấy theo $P$, và $P$ nằm ở tử số trong log.'),
             (m(math.log(p / q)), f'Đây mới là log tỉ số của kết quả thứ nhất. Bạn còn phải nhân nó với ${n(p)}$, rồi cộng phần của kết quả thứ hai.{" Số này lại âm, mà KL thì không âm." if p < q else ""}'),
             (m(abs(p - q)), 'Đây là chênh lệch giữa hai xác suất, tức total variation. KL là trung bình của log tỉ số, lấy theo $P$.')],
            f'${n(p)}\\ln\\frac{{{n(p)}}}{{{n(q)}}}+{n(1 - p)}\\ln\\frac{{{n(1 - p)}}}{{{n(1 - q)}}}={n(kl(p, q))}$. Lấy trung bình theo $Q$ thì ra {m(kl(q, p))}, tức là chiều ngược lại. Chỉ lấy một số hạng log thì mới là của một kết quả, chưa phải trung bình.')


def gradient_step(x, rate):
    return (f'Hàm $f(x)=x^2$, đang đứng ở $x={x}$, learning rate ${n(rate)}$. Sau một bước gradient descent, $x$ bằng bao nhiêu?',
            m(x - rate * 2 * x), [(m(x + rate * 2 * x), 'Bạn đã cộng gradient, tức là đang leo dốc. Muốn $f$ giảm thì phải trừ.'),
             (m(x - rate * x), 'Bạn đã lấy đạo hàm là $x$ và quên thừa số 2. Đạo hàm của $x^2$ là $2x$.'),
             (m(x - rate * x * x), f'Bạn đã trừ theo giá trị hàm $x^2={x * x}$. Bước đi phải dùng đạo hàm $2x={2 * x}$.')],
            f'Đạo hàm tại đây là $2x={2 * x}$. Bước mới: ${x}-{n(rate)}\\times{2 * x}={n(x - rate * 2 * x)}$. Cộng thay vì trừ là đang leo dốc. Trừ theo $x^2$ là dùng giá trị hàm thay cho đạo hàm.')


def attention_row(a, b, x, y):
    total = a + b
    return (f'Một query có điểm với hai key là $(\\ln{a};\\ \\ln{b})$, đã chia tỉ lệ. Hai value là ${x}$ và ${y}$. Đầu ra của attention bằng bao nhiêu?',
            m((a * x + b * y) / total), [(m((x + y) / 2), 'Bạn đã chia đều cho hai value. Hai key có điểm khác nhau, nên trọng số của chúng cũng khác nhau.'),
             (m(a * x + b * y), f'Bạn đã nhân với ${a}$ và ${b}$ mà quên chia cho tổng ${total}$. Trọng số sau softmax phải cộng bằng 1.'),
             (m((b * x + a * y) / total), f'Bạn đã tráo hai trọng số. Điểm $\\ln{a}$ thuộc về key thứ nhất, nên trọng số của nó đi với value ${x}$.')],
            f'Softmax của $(\\ln{a};\\ \\ln{b})$ là $({n(a / total)};\\,{n(b / total)})$. Đầu ra là ${n(a / total)}\\times{x}+{n(b / total)}\\times{y}={n((a * x + b * y) / total)}$. Quên chia cho tổng thì được {m(a * x + b * y)}, nằm ngoài khoảng giữa hai value.')


def attention_scale(d):
    return (f'Query và key có ${d}$ chiều. Mọi thành phần độc lập, trung bình 0, phương sai 1. Độ lệch chuẩn của tích vô hướng giữa chúng là bao nhiêu?',
            m(math.isqrt(d)), [(m(d), f'${d}$ là phương sai của tổng. Độ lệch chuẩn là căn bậc hai của số đó.'),
             (m(1), f'1 là độ lệch chuẩn của từng số hạng. Cộng ${d}$ số hạng độc lập thì phương sai cộng dồn, nên tổng dao động mạnh hơn.'),
             (m(d / 2), f'Bạn đã chia ${d}$ cho 2. Từ phương sai sang độ lệch chuẩn thì phải lấy căn bậc hai.')],
            f'Cộng ${d}$ số hạng có phương sai 1 nên phương sai là ${d}$, và độ lệch chuẩn là $\\sqrt{{{d}}}={math.isqrt(d)}$. Đó là lý do điểm số được chia cho $\\sqrt{{d_k}}$.')


def kv_cache(layers, heads, dim, tokens):
    right = 2 * layers * heads * dim * tokens * 2 / 2 ** 20
    return (f'Mô hình có ${layers}$ lớp, ${heads}$ head cho key và value, mỗi head ${dim}$ chiều, mỗi số 2 byte. KV cache của một câu ${tokens}$ token nặng bao nhiêu MiB?',
            m(right, 1), [(m(right / 2, 1), 'Bạn thiếu một thừa số 2. Mỗi token phải lưu cả key lẫn value, và mỗi số chiếm 2 byte.'),
             (m(right / layers, 1), f'Bạn mới tính cho một lớp. Lớp nào cũng có key và value riêng, nên phải nhân với ${layers}$.'),
             (m(right * 2, 1), 'Bạn thừa một thừa số 2. Chỉ có hai lần nhân 2: một lần vì có key và value, một lần vì mỗi số chiếm 2 byte.')],
            f'$2$ (key và value) $\\times{layers}\\times{heads}\\times{dim}\\times{tokens}\\times2$ byte là ${n(right, 1)}$ MiB. Quên rằng phải lưu cả key lẫn value thì chỉ còn một nửa.')


def temperature(ratio, t):
    right = ratio ** (1 / t)
    return (f'Ở $T=1$, token A có xác suất gấp ${ratio}$ lần token B. Đổi sang $T={n(t)}$ thì A gấp B bao nhiêu lần?',
            m(right, 2), [(m(ratio, 2), f'Đây vẫn là tỉ số ở $T=1$. Đổi sang $T={n(t)}$ thì A và B phải {"cách xa nhau hơn" if t < 1 else "gần nhau hơn"}.'),
             (m(ratio / t, 2), 'Bạn đã chia tỉ số xác suất cho $T$. Temperature chia logit, nên với xác suất nó thành lũy thừa $1/T$.'),
             (m(ratio ** t, 2), f'Bạn đã lấy mũ $T$ thay vì mũ $1/T$, nên đi ngược chiều. $T={n(t)}$ phải làm A và B {"cách xa nhau hơn" if t < 1 else "gần nhau hơn"}.')],
            f'Chia logit cho $T$ là lấy tỉ số mũ $1/T$: ${ratio}^{{{n(1 / t)}}}={n(right, 2)}$. Temperature tác động lên logit, nên tỉ số đổi theo lũy thừa chứ không đổi theo phép chia.')


def parameter_count(layers, d):
    right = 12 * layers * d * d / 1e6
    return (f'Một Transformer kiểu GPT-2 có ${layers}$ lớp, chiều ẩn ${d}$. Các lớp có khoảng bao nhiêu triệu tham số, chưa tính bảng embedding?',
            m(right, 0), [(m(right / 3, 0), 'Bạn mới tính phần attention, $4d^2$ mỗi lớp. Còn thiếu $8d^2$ của MLP.'),
             (m(right * 2 / 3, 0), 'Bạn mới tính phần MLP, $8d^2$ mỗi lớp. Còn thiếu $4d^2$ của attention.'),
             (m(right / 12, 0), 'Bạn tính mỗi lớp chỉ có một ma trận $d\\times d$. Attention có bốn ma trận cỡ ấy, còn MLP nặng bằng tám.')],
            f'Mỗi lớp khoảng $12d^2$: $4d^2$ cho attention và $8d^2$ cho MLP. Vậy $12\\times{layers}\\times{d}^2\\approx{n(right, 0)}$ triệu. Chỉ tính một trong hai phần thì thiếu nhiều.')


def adam_memory(billions):
    return (f'Huấn luyện mô hình ${billions}$ tỉ tham số bằng Adam. Trọng số, gradient và hai trung bình trượt đều dùng số 4 byte. Riêng các phần này cần bao nhiêu GB?',
            m(16 * billions), [(m(4 * billions), 'Đây chỉ là trọng số, 4 byte mỗi tham số. Lúc huấn luyện còn phải giữ gradient và hai trung bình trượt của Adam.'),
             (m(8 * billions), 'Bạn đã tính trọng số và gradient. Adam còn giữ hai trung bình trượt, mỗi cái cũng nặng bằng trọng số.'),
             (m(12 * billions), 'Bạn đếm ba bản, còn thiếu một. Adam giữ hai trung bình trượt cho mỗi tham số, nên có tất cả bốn bản.')],
            f'Bốn bản, mỗi bản 4 byte, là 16 byte cho mỗi tham số: $16\\times{billions}={16 * billions}$ GB, chưa kể activation. Quên hai trung bình trượt của Adam thì chỉ ra ${8 * billions}$ GB.')


def lora_count(d, r):
    return (f'Một ma trận trọng số ${d}\\times{d}$ được gắn LoRA hạng ${r}$. Phần được học có bao nhiêu nghìn tham số?',
            m(2 * d * r / 1000, 1), [(m(d * r / 1000, 1), f'Bạn mới đếm một ma trận. LoRA cần hai: một cái đưa ${d}$ chiều xuống ${r}$, một cái đưa ngược lên.'),
             (m(d * d / 1000, 1), f'Đây là số tham số của ma trận gốc, phần được giữ nguyên. LoRA chỉ học hai ma trận mỏng hạng ${r}$.'),
             (m(d / 1000 + r, 1), f'Bạn đã cộng ${n(d / 1000)}$ nghìn với ${r}$, hai số khác đơn vị. Số tham số của một ma trận là tích hai cạnh, không phải tổng.')],
            f'LoRA học hai ma trận ${d}\\times{r}$ và ${r}\\times{d}$, tổng $2\\times{d}\\times{r}={2 * d * r}$ số. Đếm một ma trận thì thiếu một nửa.')


def discounted_return(rewards, gamma):
    right = sum(r * gamma ** i for i, r in enumerate(rewards))
    listed = ';\\ '.join(map(str, rewards))
    return (f'Phần thưởng lần lượt là ${listed}$ và $\\gamma={n(gamma)}$. Return tính từ bước đầu tiên là bao nhiêu?',
            m(right, 2), [(m(sum(rewards), 2), 'Bạn đã cộng thẳng, như thể $\\gamma=1$. Phần thưởng đến muộn phải nhân thêm $\\gamma$ cho mỗi bước chờ.'),
             (m(right * gamma, 2), 'Bạn đã đếm số mũ từ 1, nên phần nào cũng bị nhân thừa một lần $\\gamma$. Bước đầu tiên ứng với $\\gamma^0=1$.'),
             (m(sum(rewards) * gamma, 2), 'Bạn đã cộng hết rồi mới nhân $\\gamma$ một lần. Mỗi bước có số mũ riêng: bước đầu là 0, bước thứ ba là 2.')],
            f'Phần thưởng đầu nhân $\\gamma^0=1$, phần tiếp theo nhân $\\gamma$, rồi $\\gamma^2$. Tổng là {m(right, 2)}. Nhân $\\gamma$ ngay từ phần thưởng đầu thì được {m(right * gamma, 2)}, tức là chiết khấu thừa một lần.')


def td_error(r, gamma, after, before):
    right = r + gamma * after - before
    return (f'Critic đoán $V(s)={before}$. Bạn nhận thưởng ${r}$ rồi tới $s\'$ có $V(s\')={after}$, với $\\gamma={n(gamma)}$. TD error là bao nhiêu?',
            m(right, 2), [(m(r - before, 2), 'Bạn đã bỏ $\\gamma V(s\')$, như thể mọi chuyện kết thúc ngay sau phần thưởng này. Từ $s\'$ vẫn còn kiếm được thêm.'),
             (m(-right, 2), 'Bạn đã lấy điều critic đoán trừ đi điều vừa thấy. TD error đi chiều ngược lại: dương nghĩa là tốt hơn dự đoán.'),
             (m(r + gamma * after, 2), f'Đây là mục tiêu TD, tức điều critic nên đoán. Bạn còn phải trừ đi điều nó đang đoán, $V(s)={before}$.')],
            f'$r+\\gamma V(s\')-V(s)={r}+{n(gamma * after)}-{before}={n(right, 2)}$. Bỏ $V(s\')$ là coi như mọi chuyện kết thúc ngay. Đổi dấu là lấy "đoán trừ thực tế".')


def ppo_clip(ratio, advantage):
    cut = min(1.2, max(.8, ratio))
    right = min(ratio * advantage, cut * advantage)
    why = ('Advantage âm mà tỉ số lại tăng, nên phép cắt không can thiệp: token này vẫn bị kéo xuống.' if advantage < 0
           else 'Tỉ số đã vượt 1,2 theo hướng được khen, nên không còn lực đẩy thêm.')
    return (f'PPO với $\\epsilon=0{{,}}2$. Một token có tỉ số $r={n(ratio)}$ và advantage $A={advantage}$. Giá trị $\\min(rA,\\ \\mathrm{{clip}}(r)A)$ là bao nhiêu?',
            m(right), [(m(max(ratio * advantage, cut * advantage)), 'Bạn đã lấy nhánh bị cắt. Cả hai nhánh đều âm, nên số nhỏ hơn là số âm sâu hơn, tức nhánh $rA$ chưa cắt.' if advantage < 0
              else 'Đây là $rA$, nhánh chưa cắt. Phép $\\min$ lấy số nhỏ hơn, và ở đây đó là nhánh đã cắt.'),
             (m(advantage), f'Bạn lấy nguyên advantage, như thể tỉ số bằng 1. Tỉ số ở đây là ${n(ratio)}$, nên phải nhân vào từng nhánh rồi mới so.'),
             (m(-right), 'Độ lớn đúng nhưng dấu bị đổi. Đổi dấu là bước viết loss để tối thiểu hóa, còn đề hỏi giá trị của chính phép $\\min$.')],
            f'Hai ứng viên là ${n(ratio)}\\times({advantage})={n(ratio * advantage)}$ và ${n(cut)}\\times({advantage})={n(cut * advantage)}$. Lấy số nhỏ hơn: {m(right)}. {why}')


def gae(first, second, gamma, lam):
    right = first + gamma * lam * second
    return (f'Hai TD error liên tiếp là $\\delta_0={first}$, $\\delta_1={second}$, sau đó kết thúc. Với $\\gamma={n(gamma)}$, $\\lambda={n(lam)}$, GAE tại bước 0 là bao nhiêu?',
            m(right, 2), [(m(first + second, 2), f'Bạn đã cộng thẳng hai TD error, như thể $\\gamma\\lambda=1$. Số hạng thứ hai phải nhân với $\\gamma\\lambda={n(gamma * lam)}$.'),
             (m(first + gamma * second, 2), 'Bạn đã nhân $\\gamma$ nhưng quên $\\lambda$. Mỗi bước nhìn xa thêm phải nhân với cả hai.'),
             (m(first, 2), f'Bạn dừng ở $\\delta_0$, tức là chọn $\\lambda=0$. Ở đây $\\lambda={n(lam)}$, nên TD error của bước sau vẫn được tính một phần.')],
            f'$\\delta_0+\\gamma\\lambda\\,\\delta_1={first}+{n(gamma * lam)}\\times({second})={n(right, 2)}$. Quên $\\lambda$ thì ra {m(first + gamma * second, 2)}. Chỉ lấy $\\delta_0$ là trường hợp $\\lambda=0$.')


def grpo_advantage(rewards, index):
    mean = sum(rewards) / len(rewards)
    others = (sum(rewards) - rewards[index]) / (len(rewards) - 1)
    listed = ';\\ '.join(map(str, rewards))
    place = ('đầu tiên', 'thứ hai', 'thứ ba', 'thứ tư')[index]
    return (f'Một nhóm GRPO có điểm $({listed})$. Mới trừ trung bình nhóm, chưa chia độ lệch chuẩn. Câu {place} được bao nhiêu?',
            m(rewards[index] - mean), [(m(mean - rewards[index]), f'Bạn đã lấy trung bình trừ điểm của câu. Câu này {"cao" if rewards[index] > mean else "thấp"} hơn trung bình nên phải nhận số {"dương" if rewards[index] > mean else "âm"}.'),
             (m(rewards[index] - others), 'Bạn đã so với trung bình của các câu còn lại, đó là cách của RLOO. GRPO lấy trung bình cả nhóm, tính cả câu này.'),
             (m(mean), 'Đây là trung bình của nhóm, tức là mốc so sánh. Bạn còn phải lấy điểm của câu trừ đi mốc ấy.')],
            f'Trung bình cả nhóm là {m(mean)}, nên câu này được ${rewards[index]}-{n(mean)}={n(rewards[index] - mean)}$. Lấy trung bình của các câu còn lại thì ra {m(rewards[index] - others)}, đó là cách của RLOO.')


def mixed_group(p, g):
    right = 1 - p ** g - (1 - p) ** g
    return (f'Mỗi câu trả lời đúng với xác suất ${n(p)}$, độc lập nhau. Một nhóm ${g}$ câu có cả câu đúng lẫn câu sai với xác suất bao nhiêu?',
            m(right), [(m(1 - (1 - p) ** g), 'Bạn mới loại nhóm sai hết, nên đây là xác suất có ít nhất một câu đúng. Nhóm đúng hết vẫn còn lẫn trong đó.'),
             (m(1 - p ** g), f'Bạn mới loại nhóm đúng hết. Nhóm sai hết cũng không có gì để so, nên phải trừ thêm ${n(1 - p)}^{g}$.'),
             (m(1 - right), 'Đây là xác suất cả nhóm giống nhau, toàn đúng hoặc toàn sai. Đề hỏi phần còn lại, nên hãy lấy 1 trừ đi số này.')],
            f'Trừ đi hai trường hợp cả nhóm giống nhau: $1-{n(p)}^{g}-{n(1 - p)}^{g}={n(right)}$. Chỉ trừ trường hợp không câu nào đúng thì ra xác suất có ít nhất một câu đúng, vẫn còn lẫn nhóm đúng hết.')


def teacher_signal(teacher, student):
    right = math.log(teacher / student)
    why = ('Số dương: teacher thích token này hơn student, nên tăng nó lên.' if teacher > student
           else 'Số âm: student đang tin token này nhiều hơn teacher, nên hạ nó xuống.')
    return (f'Student viết ra một token với xác suất ${n(student)}$. Teacher cho token đó xác suất ${n(teacher)}$. Tín hiệu $\\ln(p_T/p_S)$ là bao nhiêu?',
            m(right), [(m(-right), f'Bạn đã lật tỉ số thành $p_S/p_T$. Làm vậy thì token teacher {"thích hơn lại bị hạ xuống" if teacher > student else "ít tin hơn lại được đẩy lên"}.'),
             (m(teacher - student), 'Bạn đã lấy hiệu hai xác suất. Tín hiệu này là log của tỉ số: chia trước, rồi lấy log.'),
             (m(math.log(teacher)), 'Bạn mới lấy log xác suất của teacher. Còn phải trừ $\\ln p_S$ để biết teacher tin token này hơn hay kém student.')],
            f'$\\ln({n(teacher)}/{n(student)})={n(right)}$. {why} Lật tỉ số là đổi luôn hướng học.')


def pass_at_k(p, k):
    right = 1 - (1 - p) ** k
    return (f'Mỗi lần thử, mô hình đúng với xác suất ${n(p)}$. Thử ${k}$ lần độc lập, xác suất có ít nhất một lần đúng là bao nhiêu?',
            m(right), [(m(p * k), f'Bạn đã cộng xác suất của ${k}$ lần thử. Trường hợp đúng từ hai lần trở lên bị đếm trùng, nên kết quả lớn quá mức.'),
             (m(p ** k, 4), f'Đây là xác suất cả ${k}$ lần đều đúng{", nhỏ tới mức làm tròn thành 0" if p ** k < 5e-5 else ""}. Đề chỉ cần ít nhất một lần đúng, dễ hơn nhiều.'),
             (m((1 - p) ** k), f'Đây là xác suất cả ${k}$ lần đều sai. Bạn còn một bước nữa: lấy 1 trừ đi số này.')],
            f'$1-(1-{n(p)})^{k}={n(right)}$. Nhân thẳng $p\\times k$ là đếm trùng những lượt có nhiều lần đúng, và có thể vượt quá 1.')


def bradley_terry(k):
    return (f'Reward model cho câu A hơn câu B đúng $\\ln{k}$ điểm. Theo Bradley–Terry, A được chọn với xác suất bao nhiêu?',
            m(k / (k + 1)), [(m(1 / (k + 1)), 'Đây là xác suất B được chọn. A có điểm cao hơn, nên xác suất của A phải lớn hơn một nửa.'),
             (m(1 / k), f'$1/{k}$ là tỉ lệ thua trên thắng của A, chưa phải xác suất. A thắng ${k}$ phần, B thắng 1 phần, nên A được ${k}$ trên ${k + 1}$.'),
             (m(1 - 1 / (2 * k)), f'Bạn đã dành cho B phần $1/{2 * k}$. Với tỉ lệ ${k}:1$, B chiếm 1 trong ${k + 1}$ phần, tức là $1/{k + 1}$.')],
            f'Sigmoid của $\\ln{k}$ là $\\frac{{{k}}}{{{k}+1}}={n(k / (k + 1))}$. Nói cách khác, thắng và thua theo tỉ lệ ${k}:1$. Trả lời $1/{k}$ là nhầm tỉ lệ với xác suất.')


def ddpm_noise(a, x, e):
    keep, add = math.sqrt(a), math.sqrt(1 - a)
    right = keep * x + add * e
    return (f'DDPM có $\\bar\\alpha_t={n(a)}$, dữ liệu $x_0={x}$, nhiễu $\\epsilon={e}$. $x_t$ bằng bao nhiêu?',
            m(right, 2), [(m(a * x + (1 - a) * e, 2), 'Bạn quên lấy căn bậc hai. Dữ liệu nhân với $\\sqrt{\\bar\\alpha_t}$, nhiễu nhân với $\\sqrt{1-\\bar\\alpha_t}$.'),
             (m(add * x + keep * e, 2), 'Bạn đã đổi chỗ hai hệ số. $\\sqrt{\\bar\\alpha_t}$ đi với dữ liệu $x_0$, còn $\\sqrt{1-\\bar\\alpha_t}$ đi với nhiễu.'),
             (m(x + e, 2), 'Bạn đã cộng thẳng nhiễu vào dữ liệu. DDPM thu nhỏ cả hai theo $\\bar\\alpha_t$ trước rồi mới cộng.')],
            f'$\\sqrt{{{n(a)}}}\\times{x}+\\sqrt{{{n(1 - a)}}}\\times({e})={n(keep * x)}+({n(add * e)})={n(right, 2)}$. Quên căn bậc hai thì phương sai của $x_t$ không còn giữ được mức 1 khi dữ liệu có phương sai 1.')


def guidance(u, c, w):
    return (f'Mô hình không điều kiện đoán ${u}$, có điều kiện đoán ${c}$. Dùng công thức $u+w(c-u)$ với $w={w}$. Kết quả là bao nhiêu?',
            m(u + w * (c - u)), [(m(w * c), f'Bạn đã nhân $w$ với cả $c$. Hệ số này chỉ nhân với phần chênh $c-u={c - u}$, rồi cộng vào $u$.'),
             (m(c + w * (c - u)), f'Bạn đã cộng phần kéo vào $c$. Công thức trong đề xuất phát từ $u={u}$, nên kết quả của bạn thừa đúng một lần $c-u$.'),
             (m(c), f'Đây là dự đoán có điều kiện, ứng với $w=1$. Với $w={w}$, bạn phải đi xa hơn nữa theo hướng từ $u$ tới $c$.')],
            f'${u}+{w}\\times({c}-{u})={u + w * (c - u)}$. Với $w=1$ ta được đúng bản có điều kiện. Cộng phần kéo vào $c$ thay vì $u$ là dùng một quy ước khác, kết quả thừa đúng một lần $c-u$.')


# id: (section that teaches it, function, versions)
DRILLS = {
    'dot-product': ('B1.2', dot_product, [(2, 3, 4, -1), (1, 4, 3, -2), (3, 2, -1, 5), (5, 1, 2, -3)]),
    'softmax-gradient': ('B7.5', softmax_gradient, [(.2,), (.4,), (.7,), (.9,)]),
    'standard-error': ('F1.1', standard_error, [(6, 9), (20, 16), (9, 9), (40, 100)]),
    'bayes': ('F1.3', bayes, [(.1, .8, .1), (.2, .9, .2), (.05, .9, .2), (.1, .6, .2)]),
    'importance-weight': ('F1.6', importance_weight, [(.4, .2, 3), (.1, .4, 8), (.6, .2, 2), (.2, .5, 5)]),
    'kl-binary': ('F2.1', kl_binary, [(.8, .5), (.5, .8), (.9, .6), (.6, .2)]),
    'token-loss': ('F2.8', token_loss, [(.25,), (.1,), (.3,), (.05,)]),
    'gradient-step': ('N1.3', gradient_step, [(5, .1), (4, .2), (10, .05), (3, .3)]),
    'attention-row': ('F6.3', attention_row, [(1, 3, 8, 4), (4, 1, 10, 5), (1, 4, 20, 10), (3, 1, 2, 6)]),
    'attention-scale': ('F6.4', attention_scale, [(64,), (16,), (100,), (256,)]),
    'kv-cache': ('F7.6', kv_cache, [(32, 8, 128, 1024), (24, 8, 64, 2048), (16, 4, 128, 4096), (32, 8, 128, 2048)]),
    'temperature': ('F8.2', temperature, [(4, .5), (9, .5), (3, .5), (16, 2)]),
    'parameter-count': ('S1.1', parameter_count, [(12, 768), (24, 1024), (36, 1280), (16, 1024)]),
    'adam-memory': ('S1.2', adam_memory, [(7,), (3,), (13,), (8,)]),
    'lora-count': ('B4.4', lora_count, [(1000, 8), (2000, 16), (4000, 8), (1000, 32)]),
    'discounted-return': ('R1.3', discounted_return, [((1, 0, 4), .5), ((2, 1, 10), .9), ((0, 3, 8), .5), ((1, 2, 5), .8)]),
    'td-error': ('R2.4', td_error, [(1, .9, 10, 8), (2, .5, 6, 7), (1, .9, 20, 15), (3, .5, 4, 2)]),
    'gae': ('R10.2', gae, [(1, 4, .5, .5), (2, -3, .9, .5), (-1, 5, .8, .5), (3, 2, .9, .8)]),
    'ppo-clip': ('R4.5', ppo_clip, [(1.5, 2), (1.4, -2), (1.3, 4), (1.5, -1)]),
    'grpo-advantage': ('2.2', grpo_advantage, [((1, 0, 0, 0), 0), ((1, 1, 1, 0), 0), ((1, 0, 0, 0, 0), 0), ((3, 1, 0, 0), 0)]),
    'mixed-group': ('GR1.1', mixed_group, [(.4, 3), (.6, 3), (.7, 3), (.3, 4)]),
    'teacher-signal': ('3.6', teacher_signal, [(.6, .2), (.1, .5), (.9, .3), (.2, .8)]),
    'pass-at-k': ('C1.1', pass_at_k, [(.2, 3), (.3, 3), (.6, 3), (.4, 2)]),
    'bradley-terry': ('HF2.1', bradley_terry, [(4,), (9,), (3,), (19,)]),
    'ddpm-noise': ('N4.7', ddpm_noise, [(.64, 5, 1), (.36, 10, -1), (.64, 2, -2), (.36, 5, 2)]),
    'guidance': ('DF7.2', guidance, [(2, 3, 4), (1, 3, 5), (4, 5, 3), (1, 2, 7)]),
}


def drill_questions():
    """[{id, sec, items: [{q, opts, a, exp, sec}]}]. The right option comes first; the page mixes them."""
    result = []
    for key, (section, make, versions) in DRILLS.items():
        items = []
        for version in versions:
            question, right, wrong, why = make(*version)
            if not all(isinstance(slip, tuple) and len(slip) == 2 and len(slip[1]) >= 25 for slip in wrong):
                raise ValueError(f'Drill {key}{version}: every wrong option must be (result, what went wrong in 25 characters or more)')
            options = [right, *(value for value, _ in wrong)]
            if len(set(options)) != 4:
                raise ValueError(f'Drill {key}{version}: two options are equal: {options}')
            items.append({'q': question, 'opts': options, 'a': 0, 'exp': why, 'why': ['', *(slip for _, slip in wrong)], 'sec': section})
        result.append({'id': key, 'sec': section, 'items': items})
    return result


if __name__ == '__main__':
    for drill in drill_questions():
        print('##', drill['id'], drill['sec'])
        for item in drill['items']:
            print('  ', item['q'], '|', ' ; '.join(item['opts']), '|', item['exp'])
            for option, slip in zip(item['opts'][1:], item['why'][1:]):
                print('      ', option, '>', slip)
