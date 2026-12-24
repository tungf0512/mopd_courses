#: R1.4 | 10 phút | Chấm điểm một policy
#
# Một policy có thể đi theo vài quỹ đạo, mỗi quỹ đạo có một xác suất. Hãy tính điểm của policy đó: $J=\mathbb{E}_{\tau\sim\pi}[R(\tau)]$, với $R(\tau)=\sum_t\gamma^t r_t$.
#
# Mỗi quỹ đạo được ghi thành một cặp `(xac_suat, phan_thuong)`, trong đó `phan_thuong` là danh sách phần thưởng từng bước, tính từ bước 0.
#
# Viết xong, bạn sẽ so hai policy ở mục R1.11: một bên hay lấy 1 ngay, một bên hay chờ để nhận 2. Đoán trước xem ai thắng khi $\gamma=0{,}9$ và khi $\gamma=0{,}4$.
#% starter
def tong_chiet_khau(phan_thuong, gamma):
    # 1. Cộng các phần thưởng, bước thứ t nhân với gamma mũ t.
    return ...

def diem_policy(quy_dao, gamma):
    # 2. Lấy kỳ vọng của tổng ở trên qua mọi quỹ đạo.
    return ...

hay_lay_ngay = [(0.8, [1]), (0.2, [0, 2])]
hay_cho      = [(0.2, [1]), (0.8, [0, 2])]
for gamma in (0.9, 0.4):
    print(gamma, diem_policy(hay_lay_ngay, gamma), diem_policy(hay_cho, gamma))
#% solution
def tong_chiet_khau(phan_thuong, gamma):
    tong = 0
    for t, r in enumerate(phan_thuong):
        tong += gamma ** t * r
    return tong

def diem_policy(quy_dao, gamma):
    diem = 0
    for xac_suat, phan_thuong in quy_dao:
        diem += xac_suat * tong_chiet_khau(phan_thuong, gamma)
    return diem

hay_lay_ngay = [(0.8, [1]), (0.2, [0, 2])]
hay_cho      = [(0.2, [1]), (0.8, [0, 2])]
for gamma in (0.9, 0.4):
    print(gamma, diem_policy(hay_lay_ngay, gamma), diem_policy(hay_cho, gamma))
#% checks
def check_return():
    "Return của một quỹ đạo"
    g = tong_chiet_khau([1, 0, 4], .5)
    assert g is not None and g is not ..., 'Hàm `tong_chiet_khau` chưa trả về gì. Hãy điền chỗ `...` đầu tiên.'
    assert not gan(g, 5), 'Kết quả là 5: bạn cộng thẳng các phần thưởng mà chưa chiết khấu.'
    assert not gan(g, 1), 'Kết quả là 1: bạn chiết khấu dư một bước. Phần thưởng ở bước 0 nhận ngay nên giữ nguyên, hệ số của nó là 1.'
    assert not gan(g, 3), 'Kết quả là 3: phần thưởng cách hai bước mới bị nhân gamma một lần. Nó phải bị nhân hai lần.'
    assert not gan(g, 4.25), 'Kết quả là 4,25: bạn đã chiết khấu từ cuối về. Bước 0 phải được tính nặng nhất.'
    assert gan(g, 2), f'Phần thưởng 1, 0, 4 với gamma 0,5 cho 1 + 0 + 0,25 × 4 = 2, hàm đang cho {so(g)}.'

def check_ky_vong():
    "Lấy trung bình theo xác suất"
    j = diem_policy([(.75, [4]), (.25, [8])], .9)
    assert j is not None and j is not ..., 'Hàm `diem_policy` chưa trả về gì. Hãy điền chỗ `...` thứ hai.'
    assert not gan(j, 6), 'Kết quả là 6: bạn coi hai quỹ đạo xảy ra ngang nhau. Quỹ đạo đầu có xác suất 0,75 nên phải nặng hơn.'
    assert not gan(j, 12), 'Kết quả là 12: bạn cộng các return mà chưa nhân với xác suất.'
    assert not gan(j, 2.5), 'Kết quả là 2,5: bạn đã chia thêm cho số quỹ đạo. Các xác suất cộng lại bằng 1 rồi nên không cần chia nữa.'
    assert not gan(j, 8), 'Kết quả là 8, điểm của quỹ đạo tốt nhất. Đề hỏi điểm trung bình của policy, kể cả những lần nó đi đường kém.'
    assert gan(j, 5), f'Kỳ vọng là 0,75 × 4 + 0,25 × 8 = 5, hàm đang cho {so(j)}.'

def check_gop():
    "Ghép chiết khấu với kỳ vọng"
    j = diem_policy([(.8, [1]), (.2, [0, 2])], .4)
    assert not gan(j, 1.2), 'Kết quả là 1,2: `diem_policy` chưa dùng gamma. Bên trong nó hãy gọi `tong_chiet_khau`.'
    assert gan(j, .96), f'Policy hay lấy ngay, với gamma 0,4, có điểm 0,8 × 1 + 0,2 × 0,8 = 0,96. Hàm đang cho {so(j)}.'
#% note
# Với $\gamma=0{,}9$, policy hay chờ thắng: $1{,}64$ so với $1{,}16$. Với $\gamma=0{,}4$ thì nó thua: $0{,}84$ so với $0{,}96$. Môi trường không đổi, chỉ mục tiêu đổi. Với LLM, số quỹ đạo quá lớn để liệt kê như ở đây, nên ta phải lấy mẫu rồi tính trung bình.
#% wrong | coi hai quỹ đạo xảy ra ngang nhau
def tong_chiet_khau(p, gamma):
    return sum(gamma ** t * r for t, r in enumerate(p))
def diem_policy(quy_dao, gamma):
    return sum(tong_chiet_khau(p, gamma) for _, p in quy_dao) / len(quy_dao)
#% wrong | chiết khấu dư một bước
def tong_chiet_khau(p, gamma):
    return sum(gamma ** (t + 1) * r for t, r in enumerate(p))
def diem_policy(quy_dao, gamma):
    return sum(x * tong_chiet_khau(p, gamma) for x, p in quy_dao)
#% wrong | điểm của quỹ đạo tốt nhất
def tong_chiet_khau(p, gamma):
    return sum(gamma ** t * r for t, r in enumerate(p))
def diem_policy(quy_dao, gamma):
    return max(tong_chiet_khau(p, gamma) for _, p in quy_dao)
#% wrong | chưa dùng gamma
def tong_chiet_khau(p, gamma):
    return sum(gamma ** t * r for t, r in enumerate(p))
def diem_policy(quy_dao, gamma):
    return sum(x * sum(p) for x, p in quy_dao)
