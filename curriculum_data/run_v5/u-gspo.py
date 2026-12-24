#: U2.5 | 15 phút | Ba phương pháp, ba kiểu gradient
#
# Mỗi hàm dưới đây nhận tỉ số của các token trong một câu, advantage $A$ của câu và bề rộng cắt $\varepsilon$. Nó trả về, cho từng token, hệ số đứng trước $\nabla\log\pi_\theta$ của token ấy. Hệ số bằng 0 nghĩa là token không đẩy mô hình. Cả ba hàm đều chia cho số token $n$ của câu.
#
# Hàm `grpo` đã viết sẵn làm mẫu: token nào vượt biên về đúng phía advantage đang khuyến khích thì hệ số bằng 0, còn lại là $r_t A/n$. Bạn viết hai hàm còn lại:
#
# - `gspo`: tính tỉ số cả câu $s$ là trung bình nhân của các tỉ số. Nếu $s$ vượt biên về phía advantage khuyến khích thì mọi token bằng 0; nếu không, mọi token nhận chung hệ số $sA/n$.
# - `cispo`: mỗi token có trọng số $\min(r_t, 1+\varepsilon)$, coi như hằng số, và hệ số là trọng số ấy nhân $A/n$. CISPO chỉ có trần, không có sàn.
#% starter
import math

def grpo(ratios, A, eps):
    n = len(ratios)
    he_so = []
    for r in ratios:
        bi_cat = (A > 0 and r > 1 + eps) or (A < 0 and r < 1 - eps)
        he_so.append(0.0 if bi_cat else r * A / n)
    return he_so

def gspo(ratios, A, eps):
    n = len(ratios)
    # 1. Tính s bằng mũ của trung bình các log tỉ số.
    # 2. Xét s có vượt biên về phía advantage khuyến khích không (nhớ cả hai dấu của A).
    # 3. Trả về danh sách n hệ số giống nhau.
    return ...

def cispo(ratios, A, eps):
    n = len(ratios)
    # Hạ mỗi tỉ số xuống trần nếu cần, rồi nhân với A / n.
    return ...

cau = [2.0, 0.5]
print('GRPO :', grpo(cau, 1, 0.2))
print('GSPO :', gspo(cau, 1, 0.2))
print('CISPO:', cispo(cau, 1, 0.2))
#% solution
import math

def grpo(ratios, A, eps):
    n = len(ratios)
    he_so = []
    for r in ratios:
        bi_cat = (A > 0 and r > 1 + eps) or (A < 0 and r < 1 - eps)
        he_so.append(0.0 if bi_cat else r * A / n)
    return he_so

def gspo(ratios, A, eps):
    n = len(ratios)
    s = math.exp(sum(math.log(r) for r in ratios) / n)
    bi_cat = (A > 0 and s > 1 + eps) or (A < 0 and s < 1 - eps)
    if bi_cat:
        return [0.0] * n
    return [s * A / n] * n

def cispo(ratios, A, eps):
    n = len(ratios)
    return [min(r, 1 + eps) * A / n for r in ratios]

cau = [2.0, 0.5]
print('GRPO :', grpo(cau, 1, 0.2))
print('GSPO :', gspo(cau, 1, 0.2))
print('CISPO:', cispo(cau, 1, 0.2))
#% checks
def check_cispo():
    "CISPO hạ trọng số xuống trần nhưng vẫn cho gradient"
    h = cispo([2.0, 0.5], 1, 0.2)
    assert h is not None and h is not ..., 'Hàm `cispo` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert len(h) == 2, f'Câu có 2 token nhưng `cispo` trả về {len(h)} số.'
    assert not gan(h[0], 0), 'Token có tỉ số 2 đang nhận hệ số 0. Đó là phép cắt của PPO; CISPO vẫn cho token vượt trần đẩy mô hình.'
    assert not gan(h[0], 1), 'Token có tỉ số 2 đang nhận hệ số 1, tức 2 × A / n. Bạn chưa hạ trọng số xuống trần 1 + ε.'
    assert not gan(h[0], 1.2), 'Token đầu đang nhận 1,2. Bạn đã cắt đúng nhưng quên chia cho số token n.'
    assert gan(h, [0.6, 0.25]), f'Với [2; 0,5], A = 1, ε = 0,2, hệ số phải là [0,6; 0,25], hàm đang cho [{so(h[0])}; {so(h[1])}].'
    k = cispo([0.3, 1.5, 1.0], -2, 0.25)
    assert gan(k, [-0.2, -2.5 / 3, -2 / 3]), f'Với A = −2, ε = 0,25 và tỉ số [0,3; 1,5; 1], hệ số phải là [−0,2; −0,833; −0,667], hàm đang cho [{so(k[0])}; {so(k[1])}; {so(k[2])}]. CISPO chỉ có trần, không có sàn.'

def check_gspo_mot_ti_so():
    "GSPO dùng trung bình nhân cho cả câu"
    h = gspo([2.0, 0.5], 1, 0.2)
    assert h is not None and h is not ..., 'Hàm `gspo` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert len(h) == 2, f'Câu có 2 token nhưng `gspo` trả về {len(h)} số.'
    assert not gan(h, [0, 0.25]), 'Bạn đang cắt từng token như GRPO. GSPO tính một tỉ số cho cả câu, ở đây bằng 1, nên chưa token nào bị cắt.'
    assert gan(h, [0.5, 0.5]), f'Với [2; 0,5], tỉ số cả câu là 1 nên mỗi token nhận 0,5, hàm đang cho [{so(h[0])}; {so(h[1])}].'
    k = gspo([1.7, 0.8], 1, 0.2)
    assert not gan(k, [0, 0]), 'Với [1,7; 0,8], cả câu đang bị cắt. Bạn đã dùng tích (1,36) hoặc trung bình cộng (1,25)? Trung bình nhân chỉ là 1,166, còn trong khoảng.'
    s = (1.7 * 0.8) ** 0.5
    assert gan(k, [s / 2, s / 2]), f'Với [1,7; 0,8], mỗi token phải nhận {so(round(s / 2, 4))}, hàm đang cho {so(k[0])}.'

def check_gspo_dau_am():
    "GSPO với advantage âm"
    h = gspo([0.5, 0.6], -1, 0.2)
    assert not gan(h[0], -(0.3 ** 0.5) / 2, 1e-6), 'Advantage âm, tỉ số cả câu khoảng 0,55, đã tụt qua biên dưới 0,8. Bạn mới xét biên trên; với advantage âm thì biên dưới mới cắt.'
    assert gan(h, [0, 0]), f'Câu này phải bị cắt, mọi hệ số bằng 0, hàm đang cho {so(h[0])}.'
#% note
# Cùng câu [2; 0,5]: GRPO cho [0; 0,25], GSPO cho [0,5; 0,5], CISPO cho [0,6; 0,25]. Một câu, ba phương pháp, ba kiểu gradient. Vì thế đếm "số token được dùng" chưa đủ để so ba cách.
#% wrong | phép cắt của PPO
import math
def gspo(ratios, A, eps):
    n = len(ratios)
    s = math.exp(sum(math.log(r) for r in ratios) / n)
    return [0.0] * n if s > 1 + eps else [s * A / n] * n
def cispo(ratios, A, eps):
    n = len(ratios)
    return [0.0 if r > 1 + eps else r * A / n for r in ratios]
#% wrong | quên chia cho số token
import math
def gspo(ratios, A, eps):
    return None
def cispo(ratios, A, eps):
    return [min(r, 1 + eps) * A for r in ratios]
#% wrong | cắt từng token như GRPO
import math
def gspo(ratios, A, eps):
    n = len(ratios)
    return [0.0 if (A > 0 and r > 1 + eps) or (A < 0 and r < 1 - eps) else r * A / n for r in ratios]
def cispo(ratios, A, eps):
    n = len(ratios)
    return [min(r, 1 + eps) * A / n for r in ratios]
#% wrong | Bạn đã dùng tích
import math
def gspo(ratios, A, eps):
    n = len(ratios)
    s = math.prod(ratios)
    bi_cat = (A > 0 and s > 1 + eps) or (A < 0 and s < 1 - eps)
    return [0.0] * n if bi_cat else [s * A / n] * n
def cispo(ratios, A, eps):
    n = len(ratios)
    return [min(r, 1 + eps) * A / n for r in ratios]
#% wrong | biên dưới mới cắt
import math
def gspo(ratios, A, eps):
    n = len(ratios)
    s = math.exp(sum(math.log(r) for r in ratios) / n)
    return [0.0] * n if s > 1 + eps else [s * A / n] * n
def cispo(ratios, A, eps):
    n = len(ratios)
    return [min(r, 1 + eps) * A / n for r in ratios]
