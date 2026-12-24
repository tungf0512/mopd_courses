#: N5.2 | 12 phút | Vòng lặp sinh chữ
#
# Mô hình chỉ biết một việc: nhận một dãy ID, trả về bảng logit cỡ $T\times V$, trong đó hàng thứ $t$ là điểm số cho token đứng **sau** vị trí $t$. Để có cả câu, bạn phải tự viết vòng lặp: đoán một token, nối vào, rồi quay lại từ đầu.
#
# Viết hàm `sinh` chọn token theo greedy, tức là lấy token có logit cao nhất. Hai điều cần để ý:
#
# - Gặp token `eos` thì nối nó vào rồi dừng, dù chưa đủ `so_token` token mới.
# - Mô hình chỉ đọc được tối đa `ctx` token mỗi lần. Dãy dài hơn thì chỉ đưa phần gần nhất.
#
# Hàm trả về cả dãy, gồm prompt và các token mới.
#% starter
import numpy as np

CHU = ['<eos>', 'tôi', 'đi', 'học', 'về', 'nhà']
KE_TIEP = {1: 2, 2: 3, 3: 4, 4: 5, 5: 0, 0: 0}

def mo_hinh(ids):
    # Mô hình đồ chơi: mỗi token có một token kế tiếp quen thuộc.
    assert len(ids) <= 4, 'mô hình này chỉ đọc được 4 token'
    logits = np.zeros((len(ids), len(CHU)))
    for t, i in enumerate(ids):
        logits[t, KE_TIEP[i]] = 5.0
    return logits

def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        # 1. Đưa cho mô hình phần gần nhất của ids, không dài quá ctx.
        # 2. Chọn token từ hàng logit của vị trí cuối.
        # 3. Nối token ấy vào ids, và dừng nếu nó là eos.
        ...
    return ids

ids = sinh(mo_hinh, [1], 10, 4, 0)
print(ids)
print(' '.join(CHU[i] for i in ids))
#% solution
import numpy as np

CHU = ['<eos>', 'tôi', 'đi', 'học', 'về', 'nhà']
KE_TIEP = {1: 2, 2: 3, 3: 4, 4: 5, 5: 0, 0: 0}

def mo_hinh(ids):
    # Mô hình đồ chơi: mỗi token có một token kế tiếp quen thuộc.
    assert len(ids) <= 4, 'mô hình này chỉ đọc được 4 token'
    logits = np.zeros((len(ids), len(CHU)))
    for t, i in enumerate(ids):
        logits[t, KE_TIEP[i]] = 5.0
    return logits

def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        logits = mo_hinh(ids[-ctx:])
        moi = int(np.argmax(logits[-1]))
        ids.append(moi)
        if moi == eos:
            break
    return ids

ids = sinh(mo_hinh, [1], 10, 4, 0)
print(ids)
print(' '.join(CHU[i] for i in ids))
#% checks
import numpy as np

def _may(ctx):
    # Token kế tiếp luôn là số liền sau; các vị trí đầu được cho logit cao hơn để lộ lỗi đọc nhầm hàng.
    def chay(ids):
        ids = [int(i) for i in ids]
        assert ids, 'Mô hình được gọi với dãy rỗng. Lần nào cũng phải đưa ít nhất một token.'
        assert len(ids) <= ctx, f'Mô hình chỉ đọc được {ctx} token mà bạn đưa {len(ids)}. Hãy cắt bớt trước khi gọi.'
        logits = np.zeros((len(ids), 10))
        for t, i in enumerate(ids):
            logits[t, (i + 1) % 10] = 9 - t
        return logits
    return chay

def _sinh(prompt, so_token, ctx=8, eos=9):
    ids = sinh(_may(ctx), list(prompt), so_token, ctx, eos)
    assert ids is not None and ids is not ..., 'Hàm không trả về dãy token.'
    return [int(i) for i in ids]

def _viet(ids):
    return ' '.join(map(str, ids))

def check_noi():
    "Nối token mới rồi đoán tiếp"
    ids = _sinh([5, 2], 3)
    assert ids != [5, 2], 'Dãy trả về vẫn y như prompt. Hãy điền phần trong vòng lặp.'
    assert ids != [3, 4, 5], 'Hàm chỉ trả về các token mới. Đề cần cả dãy, gồm prompt.'
    assert ids[2:3] != [6], 'Token mới đầu tiên là 6, tức là token đứng sau số 5. Bạn đang đọc nhầm hàng logit: phải đọc hàng của vị trí cuối, ở đây là số 2.'
    assert ids != [5, 2, 3, 3, 3], 'Vòng nào cũng ra cùng một token. Mô hình đang được đưa lại đúng prompt cũ, chưa thấy token bạn vừa sinh.'
    assert len(ids) == 5, f'Prompt 2 token, sinh thêm 3 thì dãy phải có 5 token. Hàm đang trả về {len(ids)}.'
    assert ids == [5, 2, 3, 4, 5], f'Mô hình thử luôn đoán số liền sau, nên từ 5 2 phải ra 5 2 3 4 5. Hàm đang cho {_viet(ids)}.'

def check_dung():
    "Dừng khi gặp eos"
    ids = _sinh([7], 6)
    assert len(ids) < 7, f'Token 9 là eos mà hàm vẫn viết tiếp: {_viet(ids)}. Mô hình đã nói xong thì phải dừng.'
    assert ids != [7, 8], 'Hàm dừng đúng lúc nhưng bỏ mất eos. Đề cần nối eos vào rồi mới dừng.'
    assert ids == [7, 8, 9], f'Từ 7 phải ra 7 8 9 rồi dừng. Hàm đang cho {_viet(ids)}.'

def check_ngu_canh():
    "Dãy dài hơn ngữ cảnh"
    ids = _sinh([0, 1, 2], 4, ctx=3)
    assert ids[:4] != [0, 1, 2, 3] or ids[4:] != [3, 3, 3], 'Từ lúc dãy dài quá ngữ cảnh, token mới cứ lặp lại. Bạn đang giữ phần đầu của dãy, trong khi token vừa viết nằm ở cuối.'
    assert ids[:3] == [0, 1, 2], f'Chỉ cắt phần đưa vào mô hình thôi, dãy trả về vẫn phải còn đủ từ đầu. Hàm đang cho {_viet(ids)}.'
    assert ids == [0, 1, 2, 3, 4, 5, 6], f'Với ngữ cảnh 3 token, từ 0 1 2 phải ra 0 1 2 3 4 5 6. Hàm đang cho {_viet(ids)}.'
#% note
# Mọi chatbot đều chạy vòng lặp này. Mô hình thật chỉ thay `argmax` bằng một lần bốc ngẫu nhiên có temperature, và dùng KV cache để khỏi đọc lại cả dãy ở mỗi vòng.
#% wrong | đưa lại đúng prompt cũ
import numpy as np
def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        ids.append(int(np.argmax(mo_hinh(prompt[-ctx:])[-1])))
        if ids[-1] == eos:
            break
    return ids
#% wrong | đọc nhầm hàng logit
import numpy as np
def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        ids.append(int(np.argmax(mo_hinh(ids[-ctx:])[0])))
        if ids[-1] == eos:
            break
    return ids
#% wrong | mà hàm vẫn viết tiếp
import numpy as np
def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        ids.append(int(np.argmax(mo_hinh(ids[-ctx:])[-1])))
    return ids
#% wrong | giữ phần đầu của dãy
import numpy as np
def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        ids.append(int(np.argmax(mo_hinh(ids[:ctx])[-1])))
        if ids[-1] == eos:
            break
    return ids
#% wrong | Mô hình chỉ đọc được 3 token mà bạn đưa 4
import numpy as np
def sinh(mo_hinh, prompt, so_token, ctx, eos):
    ids = list(prompt)
    for _ in range(so_token):
        ids.append(int(np.argmax(mo_hinh(ids)[-1])))
        if ids[-1] == eos:
            break
    return ids
