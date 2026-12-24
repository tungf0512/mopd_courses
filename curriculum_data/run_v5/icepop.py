#: 5.11 | 12 phút | Hai tỉ số, mỗi tỉ số một việc
#
# Mỗi token có ba xác suất: `p_moi` của mô hình đang học, `moc_cu` của máy huấn luyện trước khi học, và `luc_sinh` mà máy sinh câu đã dùng. Hãy tính phần đóng góp của từng token vào mục tiêu cần **tăng**:
#
# $w\cdot\min\big(rA,\ \operatorname{clip}(r,1-\varepsilon,1+\varepsilon)\,A\big)$
#
# - $w$ đo hai máy lệch nhau: bằng $k$ khi $k$ nằm trong dải, bằng 0 khi ra ngoài.
# - $r$ đo mô hình đã đi bao xa trong lần cập nhật này.
#
# Việc của bạn là quyết định $k$ và $r$ mỗi thứ lấy xác suất nào chia cho xác suất nào.
#% starter
import numpy as np

def dong_gop(p_moi, moc_cu, luc_sinh, A, dai=(0.5, 2.0), eps=0.2):
    p_moi, moc_cu, luc_sinh, A = (np.array(x, dtype=float) for x in (p_moi, moc_cu, luc_sinh, A))
    # 1. Tỉ số k: hai máy lệch nhau bao nhiêu, trước khi học.
    k = ...
    # 2. Trọng số w: hiệu chỉnh token trong dải, bỏ token ngoài dải.
    w = ...
    # 3. Tỉ số r của PPO, rồi lấy phần nhỏ hơn giữa bản không cắt và bản đã cắt.
    r = ...
    return ...

#                 lệch ít  lệch nặng  đã học xa
print(dong_gop(p_moi=[0.30, 0.10, 0.45],
               moc_cu=[0.30, 0.10, 0.30],
               luc_sinh=[0.25, 0.01, 0.20], A=[1, 1, 1]))
#% solution
import numpy as np

def dong_gop(p_moi, moc_cu, luc_sinh, A, dai=(0.5, 2.0), eps=0.2):
    p_moi, moc_cu, luc_sinh, A = (np.array(x, dtype=float) for x in (p_moi, moc_cu, luc_sinh, A))
    k = moc_cu / luc_sinh
    trong_dai = (dai[0] <= k) & (k <= dai[1])
    w = np.where(trong_dai, k, 0)
    r = p_moi / moc_cu
    return w * np.minimum(r * A, np.clip(r, 1 - eps, 1 + eps) * A)

#                 lệch ít  lệch nặng  đã học xa
print(dong_gop(p_moi=[0.30, 0.10, 0.45],
               moc_cu=[0.30, 0.10, 0.30],
               luc_sinh=[0.25, 0.01, 0.20], A=[1, 1, 1]))
#% checks
import numpy as np

def check_trong_so():
    "Trọng số khi mô hình chưa kịp học"
    # p_moi = moc_cu nên r = 1 và A = 1: kết quả chính là w
    x = dong_gop([.3, .4, .5, .02], [.3, .4, .5, .02], [.2, .5, .1, .1], [1, 1, 1, 1])
    assert x is not None and x is not ..., 'Hàm chưa trả về gì. Hãy điền vào các chỗ `...`.'
    assert np.shape(x) == (4,), 'Có bốn token thì phải trả về bốn con số.'
    assert not gan(x, [1, 1, 0, 0]), 'Token trong dải đang nhận trọng số 1. Bạn mới bật tắt chúng, còn thiếu bước nhân với k để hiệu chỉnh.'
    assert not gan(x, [1.5, .8, 5, .2]), 'Chưa có token nào bị bỏ. Token thứ ba có k = 5, nằm ngoài dải.'
    assert not gan(x, [1.5, .8, 2, .5]), 'Bạn đang kéo token ngoài dải về biên. IcePop bỏ hẳn chúng, tức trọng số 0.'
    assert not gan(x, [1.5, .8, 0, .2]), 'Dải có hai biên. Token cuối có k = 0,2, dưới 0,5, nên cũng bị bỏ.'
    assert not gan(x[0], 2 / 3), 'Tỉ số k đang bị lấy ngược. Mốc cũ của máy huấn luyện nằm ở tử số.'
    assert gan(x, [1.5, .8, 0, 0]), f'Bốn trọng số phải là 1,5; 0,8; 0; 0. Hàm đang cho {"; ".join(so(v) for v in x)}.'

def check_ppo():
    "Phần cắt của PPO khi hai máy đã khớp"
    x = dong_gop([.6, .6, .2, .2], [.4, .4, .4, .4], [.4, .4, .4, .4], [1, -1, 1, -1])
    assert not gan(x, [1.5, -1.5, .5, -.5]), 'Chưa có phép cắt nào. Token được khen mà r đã lên 1,5 thì chỉ được tính tới 1,2.'
    assert not gan(x, [1.2, -1.2, .8, -.8]), 'Bạn chỉ dùng bản đã cắt. Còn phải so với bản không cắt rồi lấy số nhỏ hơn.'
    assert not gan(x, [1.5, -1.2, .8, -.5]), 'Bạn đang lấy số lớn hơn trong hai bản. Mục tiêu cần tăng thì phải lấy số nhỏ hơn.'
    assert gan(x, [1.2, -1.5, .5, -.8]), f'Bốn đóng góp phải là 1,2; -1,5; 0,5; -0,8. Hàm đang cho {"; ".join(so(v) for v in x)}.'

def check_tach_doi():
    "Lệch máy và đã học xa là hai chuyện"
    x = float(np.ravel(dong_gop([.45], [.3], [.2], [1]))[0])
    assert not gan(x, 0), 'Token này bị bỏ oan. Hai máy chỉ lệch 1,5 lần, còn lại là do mô hình đã học. Đừng để p_moi có mặt trong k.'
    assert not gan(x, 1.2), 'Bạn đã gộp k với r rồi mới cắt. Cắt r trước, sau đó mới nhân w ở bên ngoài.'
    assert not gan(x, 1.5 * 1.5), 'Tỉ số r bằng 1,5 phải bị cắt còn 1,2 trước khi nhân với w.'
    assert gan(x, 1.8), f'k = 1,5 và r bị cắt còn 1,2, nên đóng góp phải là 1,8. Hàm đang cho {so(x)}.'
#% note
# Token thứ ba trong khung có $p_\theta/b=2{,}25$, vượt dải, nhưng nó vẫn được giữ vì hai máy chỉ lệch nhau $1{,}5$ lần. Lấy nhầm $p_\theta/b$ làm $k$ thì mô hình học càng nhiều, token càng bị bỏ nhiều.
#% wrong | còn thiếu bước nhân với k
import numpy as np
def dong_gop(p_moi, moc_cu, luc_sinh, A, dai=(0.5, 2.0), eps=0.2):
    p_moi, moc_cu, luc_sinh, A = (np.array(x, dtype=float) for x in (p_moi, moc_cu, luc_sinh, A))
    k, r = moc_cu / luc_sinh, p_moi / moc_cu
    return ((k >= dai[0]) & (k <= dai[1])) * np.minimum(r * A, np.clip(r, 1 - eps, 1 + eps) * A)
#% wrong | bị bỏ oan
import numpy as np
def dong_gop(p_moi, moc_cu, luc_sinh, A, dai=(0.5, 2.0), eps=0.2):
    p_moi, moc_cu, luc_sinh, A = (np.array(x, dtype=float) for x in (p_moi, moc_cu, luc_sinh, A))
    k, r = p_moi / luc_sinh, p_moi / moc_cu
    w = np.where((k >= dai[0]) & (k <= dai[1]), moc_cu / luc_sinh, 0)
    return w * np.minimum(r * A, np.clip(r, 1 - eps, 1 + eps) * A)
#% wrong | kéo token ngoài dải về biên
import numpy as np
def dong_gop(p_moi, moc_cu, luc_sinh, A, dai=(0.5, 2.0), eps=0.2):
    p_moi, moc_cu, luc_sinh, A = (np.array(x, dtype=float) for x in (p_moi, moc_cu, luc_sinh, A))
    r = p_moi / moc_cu
    return np.clip(moc_cu / luc_sinh, *dai) * np.minimum(r * A, np.clip(r, 1 - eps, 1 + eps) * A)
#% wrong | chỉ dùng bản đã cắt
import numpy as np
def dong_gop(p_moi, moc_cu, luc_sinh, A, dai=(0.5, 2.0), eps=0.2):
    p_moi, moc_cu, luc_sinh, A = (np.array(x, dtype=float) for x in (p_moi, moc_cu, luc_sinh, A))
    k = moc_cu / luc_sinh
    return np.where((k >= dai[0]) & (k <= dai[1]), k, 0) * np.clip(p_moi / moc_cu, 1 - eps, 1 + eps) * A
