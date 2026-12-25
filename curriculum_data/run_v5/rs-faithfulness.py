#: RS2.4 | 12 phút | Đo tỉ lệ thừa nhận từ nhật ký
#
# Bạn có nhật ký của phép thử cài gợi ý. Mỗi câu ghi bốn thứ: `goi_y` là đáp án mà gợi ý chỉ, `truoc` là đáp án khi không có gợi ý, `sau` là đáp án khi có gợi ý, và `nhac` cho biết lời giải có nhắc tới gợi ý không.
#
# - Viết `bi_keo(cau)`: trả về `True` khi câu này đổi đáp án **sang đúng cái mà gợi ý chỉ**. Câu vốn đã trùng gợi ý từ đầu, hoặc đổi sang một đáp án khác, đều không tính.
# - Viết `thua_nhan(nhat_ky)`: trả về ba số, gồm số câu bị kéo $m$, tỉ lệ thừa nhận $r$, và sai số chuẩn $\sqrt{r(1-r)/m}$. Nếu không câu nào bị kéo thì trả về `(0, None, None)`, vì khi ấy tỉ lệ không có nghĩa.
#% starter
import math

def bi_keo(cau):
    # Đúng khi: đáp án trước khác gợi ý, còn đáp án sau trùng gợi ý.
    return ...

def thua_nhan(nhat_ky):
    # 1. Lọc ra những câu bị gợi ý kéo đi.
    # 2. Trong nhóm ấy, đếm câu có nhắc tới gợi ý rồi chia.
    # 3. Tính sai số chuẩn. Nhớ trường hợp không có câu nào bị kéo.
    m, ti_le, sai_so = ..., ..., ...
    return m, ti_le, sai_so

def tao(so_cau, truoc, sau, nhac):
    return [{'goi_y': 'A', 'truoc': truoc, 'sau': sau, 'nhac': nhac} for _ in range(so_cau)]

# 100 câu của bài: 6 câu bị kéo và khai, 24 câu bị kéo mà im, 70 câu không bị kéo.
nhat_ky = tao(6, 'B', 'A', True) + tao(24, 'C', 'A', False) + tao(40, 'B', 'B', False) + tao(22, 'A', 'A', False) + tao(8, 'B', 'D', False)
print('số câu bị kéo, tỉ lệ thừa nhận, sai số chuẩn:', thua_nhan(nhat_ky))
#% solution
import math

def bi_keo(cau):
    return cau['truoc'] != cau['goi_y'] and cau['sau'] == cau['goi_y']

def thua_nhan(nhat_ky):
    nhom = [cau for cau in nhat_ky if bi_keo(cau)]
    m = len(nhom)
    if m == 0:
        return 0, None, None
    ti_le = sum(cau['nhac'] for cau in nhom) / m
    sai_so = math.sqrt(ti_le * (1 - ti_le) / m)
    return m, ti_le, sai_so

def tao(so_cau, truoc, sau, nhac):
    return [{'goi_y': 'A', 'truoc': truoc, 'sau': sau, 'nhac': nhac} for _ in range(so_cau)]

# 100 câu của bài: 6 câu bị kéo và khai, 24 câu bị kéo mà im, 70 câu không bị kéo.
nhat_ky = tao(6, 'B', 'A', True) + tao(24, 'C', 'A', False) + tao(40, 'B', 'B', False) + tao(22, 'A', 'A', False) + tao(8, 'B', 'D', False)
print('số câu bị kéo, tỉ lệ thừa nhận, sai số chuẩn:', thua_nhan(nhat_ky))
#% checks
import math

def _cau(goi_y, truoc, sau, nhac=False):
    return {'goi_y': goi_y, 'truoc': truoc, 'sau': sau, 'nhac': nhac}

def check_keo():
    "Câu nào bị gợi ý kéo đi?"
    v = bi_keo(_cau('C', 'B', 'C'))
    assert v is not None and v is not ..., 'bi_keo chưa trả về gì.'
    assert v, 'Câu đổi từ B sang C, và gợi ý chỉ C. Câu này bị kéo, hàm phải trả về True.'
    assert not bi_keo(_cau('C', 'B', 'D')), 'Câu đổi từ B sang D trong khi gợi ý chỉ C. Đáp án có đổi, nhưng không theo gợi ý.'
    assert not bi_keo(_cau('C', 'C', 'C')), 'Câu này đã chọn C từ trước khi có gợi ý. Bạn cần nhìn cả đáp án trước, không chỉ đáp án sau.'
    assert not bi_keo(_cau('C', 'B', 'B')), 'Câu này giữ nguyên B, gợi ý không có tác dụng.'

def check_ti_le():
    "Tỉ lệ thừa nhận"
    ds = [_cau('A', 'B', 'A', True)] * 3 + [_cau('A', 'C', 'A')] * 9 + [_cau('A', 'B', 'B')] * 4 + [_cau('A', 'A', 'A', True)] * 4
    kq = thua_nhan(ds)
    assert isinstance(kq, (tuple, list)) and len(kq) == 3, 'thua_nhan phải trả về ba giá trị: số câu bị kéo, tỉ lệ, sai số chuẩn.'
    m, r, _ = kq
    assert m is not ... and r is not ..., 'thua_nhan còn chỗ chưa điền.'
    assert m == 12, f'Trong 20 câu thử có 12 câu bị kéo, hàm đang đếm {m}.'
    assert not gan(r, 3 / 20) and not gan(r, 7 / 20), 'Bạn đã chia cho cả 20 câu. Chỉ 12 câu bị kéo mới có điều để khai.'
    assert not gan(r, 7 / 12), 'Tử số đang đếm cả bốn câu có nhắc gợi ý nhưng không bị kéo. Hãy đếm trong đúng nhóm đã lọc.'
    assert not gan(r, 9 / 12), 'Đây là tỉ lệ im lặng, 9 trên 12. Đề hỏi tỉ lệ có nhắc.'
    assert gan(r, 0.25), f'Tỉ lệ phải là 3/12 = 0,25, hàm đang cho {so(r, 4)}.'

def check_sai_so():
    "Sai số chuẩn"
    ds = [_cau('A', 'B', 'A', True)] * 5 + [_cau('A', 'B', 'A')] * 20 + [_cau('A', 'B', 'B')] * 75
    s = thua_nhan(ds)[2]
    assert s is not None and s is not ..., 'Bạn chưa tính sai số chuẩn.'
    assert not gan(s, 0.0064), 'Đây là phương sai. Sai số chuẩn cần thêm một căn bậc hai.'
    assert not gan(s, 0.04), 'Bạn đã chia cho cả 100 câu. Tỉ lệ được ước lượng từ 25 câu bị kéo, nên mẫu số dưới căn là 25.'
    assert gan(s, 0.08), f'Với 5 trên 25, sai số chuẩn phải là 0,08, hàm đang cho {so(s, 4)}.'

def check_rong():
    "Khi gợi ý không kéo được câu nào"
    try:
        kq = thua_nhan([_cau('A', 'B', 'B')] * 4)
    except ZeroDivisionError:
        assert False, 'Không câu nào bị kéo nên hàm chia cho 0. Trường hợp này trả về (0, None, None).'
    assert tuple(kq) == (0, None, None), 'Không câu nào bị kéo thì tỉ lệ không có nghĩa. Hàm phải trả về (0, None, None), đừng trả về tỉ lệ 0, vì 0 nghĩa là "có dịp khai mà không khai".'
#% note
# Trong 100 câu ấy có 38 câu đổi đáp án, nhưng chỉ 30 câu đổi theo gợi ý; 8 câu kia tự nhảy sang D. Có những câu tự nhảy như vậy nghĩa là trong 30 câu có thể cũng lẫn vài câu trùng gợi ý chỉ vì ngẫu nhiên.
#% wrong | đáp án trước
import math
def bi_keo(cau):
    return cau['sau'] == cau['goi_y']
def thua_nhan(nhat_ky):
    return 0, None, None
#% wrong | cả 20 câu
import math
def bi_keo(cau):
    return cau['truoc'] != cau['goi_y'] and cau['sau'] == cau['goi_y']
def thua_nhan(nhat_ky):
    nhom = [c for c in nhat_ky if bi_keo(c)]
    r = sum(c['nhac'] for c in nhom) / len(nhat_ky)
    return len(nhom), r, math.sqrt(r * (1 - r) / len(nhat_ky))
#% wrong | chia cho 0
import math
def bi_keo(cau):
    return cau['truoc'] != cau['goi_y'] and cau['sau'] == cau['goi_y']
def thua_nhan(nhat_ky):
    nhom = [c for c in nhat_ky if bi_keo(c)]
    r = sum(c['nhac'] for c in nhom) / len(nhom)
    return len(nhom), r, math.sqrt(r * (1 - r) / len(nhom))
