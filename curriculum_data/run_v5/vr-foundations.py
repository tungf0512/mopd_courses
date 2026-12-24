#: VR1.3 | 10 phút | Một điểm ở cuối, rải lên những token nào?
#
# Agent viết một câu trả lời có gọi công cụ. Bạn có log-xác suất của từng token, một mặt nạ (1 là token do mô hình viết, 0 là prompt hoặc chữ công cụ trả về), và một phần thưởng cho cả câu.
#
# Hãy viết loss để optimizer đi theo đúng gradient của mục này:
#
# - Với mỗi câu, cộng $\log\pi_\theta$ của những token mô hình tự viết, rồi nhân với phần thưởng của câu ấy.
# - Lấy trung bình trên các câu.
# - Optimizer luôn làm loss **nhỏ đi**, còn ta muốn phần thưởng **lớn lên**. Hãy chọn dấu cho hợp.
#% starter
def loss(cac_cau):
    # Mỗi câu là một từ điển: {'logp': [...], 'mat_na': [...], 'thuong': số}
    tong = 0
    for cau in cac_cau:
        # 1. Cộng logp của các token mô hình tự viết.
        tong_logp = ...
        # 2. Nhân với phần thưởng rồi cộng dồn vào tong.
    # 3. Lấy trung bình trên các câu, chọn dấu cho đúng.
    return ...

cau_dung = {'logp': [-0.2, -0.5, -3.0, -0.3], 'mat_na': [1, 1, 0, 1], 'thuong': 1}
cau_sai = {'logp': [-0.4, -0.6], 'mat_na': [1, 1], 'thuong': 0}
print(loss([cau_dung, cau_sai]))
#% solution
def loss(cac_cau):
    tong = 0
    for cau in cac_cau:
        tong_logp = sum(lp * m for lp, m in zip(cau['logp'], cau['mat_na']))
        tong += cau['thuong'] * tong_logp
    return -tong / len(cac_cau)

cau_dung = {'logp': [-0.2, -0.5, -3.0, -0.3], 'mat_na': [1, 1, 0, 1], 'thuong': 1}
cau_sai = {'logp': [-0.4, -0.6], 'mat_na': [1, 1], 'thuong': 0}
print(loss([cau_dung, cau_sai]))
#% checks
def check_mot_cau():
    "Một câu không gọi công cụ"
    l = loss([{'logp': [-1.0, -2.0], 'mat_na': [1, 1], 'thuong': 1}])
    assert l is not None and l is not ..., 'Hàm chưa trả về loss. Hãy điền vào các chỗ `...`.'
    assert not gan(l, -3), 'Loss đang là −3. Làm nó nhỏ đi nghĩa là đẩy xác suất của câu được thưởng xuống. Dấu đang ngược.'
    assert not gan(l, 1.5), 'Loss đang là 1,5: bạn lấy trung bình theo token. Log-xác suất của cả câu là tổng trên các token.'
    assert gan(l, 3), f'Câu này có tổng logp là −3 và phần thưởng 1, nên loss phải là 3. Hàm đang cho {so(l)}.'

def check_mat_na():
    "Bỏ chữ do công cụ trả về"
    l = loss([{'logp': [-1.0, -5.0, -2.0], 'mat_na': [1, 0, 1], 'thuong': 1}])
    assert not gan(l, 8), 'Loss đang là 8, đã tính cả token giữa có logp −5. Token ấy do công cụ trả về, mô hình không quyết định nó.'
    assert gan(l, 3), f'Bỏ token giữa ra thì loss phải là 3, hàm đang cho {so(l)}.'

def check_nhieu_cau():
    "Trung bình trên nhiều câu, có phần thưởng khác nhau"
    cac_cau = [{'logp': [-1.0, -2.0], 'mat_na': [1, 1], 'thuong': 1},
               {'logp': [-4.0], 'mat_na': [1], 'thuong': 0},
               {'logp': [-1.0, -9.0, -1.0], 'mat_na': [1, 0, 1], 'thuong': 0.5}]
    l = loss(cac_cau)
    assert not gan(l, 9 / 3), 'Có vẻ mọi câu đều được đẩy như nhau. Mỗi câu phải nhân với phần thưởng của chính nó.'
    assert not gan(l, 4), 'Bạn mới cộng các câu lại, còn thiếu phép chia cho số câu.'
    assert not gan(l, 4 / 2), 'Bạn chia cho số câu có thưởng. Câu được 0 điểm vẫn là một câu trong batch, nên vẫn phải đếm.'
    assert not gan(l, 4 / 5), 'Bạn chia cho số token mô hình viết. Đề hỏi trung bình trên các câu.'
    assert gan(l, 4 / 3), f'Batch này phải ra 1,3333, hàm đang cho {so(l)}.'
#% note
# Trong câu đúng, ba token mô hình viết cùng nhận hệ số 1, kể cả token chẳng góp gì cho đáp án. Câu sai được 0 điểm nên không góp gradient nào: nó không bị phạt. Muốn nó bị đẩy xuống, bạn cần trừ đi một mốc so sánh.
#% wrong | Dấu đang ngược
def loss(cac_cau):
    tong = 0
    for cau in cac_cau:
        tong += cau['thuong'] * sum(lp * m for lp, m in zip(cau['logp'], cau['mat_na']))
    return tong / len(cac_cau)
#% wrong | do công cụ trả về
def loss(cac_cau):
    return -sum(cau['thuong'] * sum(cau['logp']) for cau in cac_cau) / len(cac_cau)
#% wrong | trung bình theo token
def loss(cac_cau):
    tong = 0
    for cau in cac_cau:
        tong += cau['thuong'] * sum(lp * m for lp, m in zip(cau['logp'], cau['mat_na'])) / sum(cau['mat_na'])
    return -tong / len(cac_cau)
#% wrong | thiếu phép chia cho số câu
def loss(cac_cau):
    return -sum(cau['thuong'] * sum(lp * m for lp, m in zip(cau['logp'], cau['mat_na'])) for cau in cac_cau)
