#: MI1.3 | 12 phút | Điểm Pareto mà quét trọng số không thấy
#
# Mỗi phương án là một cặp loss $(L_A, L_B)$, càng nhỏ càng tốt. Phương án $p$ bị $q$ **trội hơn hẳn** khi $q$ không tệ hơn $p$ ở loss nào và tốt hơn hẳn ở ít nhất một loss.
#
# - Viết `pareto(cac_phuong_an)` trả về những phương án không bị phương án nào trội hơn hẳn, giữ thứ tự ban đầu.
# - Viết `duoc_chon(cac_phuong_an, cac_w)`: với mỗi $w$, tìm phương án có $wL_A+(1-w)L_B$ nhỏ nhất, rồi trả về tập các phương án từng được chọn.
#
# Trước khi chạy, hãy đoán: với ba phương án của bài, hai tập này khác nhau ở đâu?
#% starter
def troi_hon(q, p):
    # q trội hơn hẳn p: không tệ hơn ở cả hai loss, và khác p ở ít nhất một loss.
    return ...

def pareto(cac_phuong_an):
    # Giữ những phương án không bị phương án nào trội hơn hẳn.
    return ...

def duoc_chon(cac_phuong_an, cac_w):
    chon = set()
    for w in cac_w:
        # Tìm phương án có tổng có trọng số nhỏ nhất rồi thêm vào chon.
        pass
    return chon

ba = [(0, 2), (1.2, 1.2), (2, 0)]
cac_w = [k / 100 for k in range(101)]
print('Pareto:', pareto(ba))
print('Được chọn:', duoc_chon(ba, cac_w))
#% solution
def troi_hon(q, p):
    khong_te_hon = q[0] <= p[0] and q[1] <= p[1]
    return khong_te_hon and q != p

def pareto(cac_phuong_an):
    return [p for p in cac_phuong_an if not any(troi_hon(q, p) for q in cac_phuong_an)]

def duoc_chon(cac_phuong_an, cac_w):
    chon = set()
    for w in cac_w:
        tot_nhat = min(cac_phuong_an, key=lambda p: w * p[0] + (1 - w) * p[1])
        chon.add(tot_nhat)
    return chon

ba = [(0, 2), (1.2, 1.2), (2, 0)]
cac_w = [k / 100 for k in range(101)]
print('Pareto:', pareto(ba))
print('Được chọn:', duoc_chon(ba, cac_w))
#% checks
def check_loai_bi_troi():
    "Bỏ phương án bị trội hơn hẳn"
    p = pareto([(0, 3), (1, 1), (2, 2), (3, 0)])
    assert p is not None and p is not ..., 'Hàm `pareto` chưa trả về gì. Hãy điền các chỗ `...`.'
    assert p != [], 'Hàm trả về danh sách rỗng. Có lẽ mỗi phương án đang tự trội hơn chính nó: hãy đòi q khác p.'
    assert (2, 2) not in p, '(2; 2) thua (1; 1) ở cả hai loss mà vẫn được giữ lại. Hàm `troi_hon` chưa nhận ra trường hợp này.'
    assert p == [(0, 3), (1, 1), (3, 0)], f'Ba phương án không bị trội là (0; 3), (1; 1), (3; 0), hàm đang cho {p}.'

def check_bang_nhau_mot_ben():
    "Hòa ở một loss vẫn có thể bị trội"
    p = pareto([(1, 2), (1, 3), (0, 5)])
    assert (1, 3) not in p, '(1; 3) hòa (1; 2) ở loss đầu và tệ hơn ở loss sau, nên bị trội hơn hẳn. Bạn đang đòi q tốt hơn ở cả hai loss.'
    assert p == [(1, 2), (0, 5)], f'Phải còn lại (1; 2) và (0; 5), hàm đang cho {p}.'

def check_quet_trong_so():
    "Quét trọng số"
    ws = [k / 50 for k in range(51)]
    chon = duoc_chon([(0, 2), (1.2, 1.2), (2, 0)], ws)
    assert chon, 'Tập được chọn đang rỗng. Trong vòng lặp, hãy thêm phương án tốt nhất của mỗi w vào `chon`.'
    assert (1.2, 1.2) not in chon, 'Phương án giữa đang được chọn. Kiểm tra lại: tổng có trọng số phải lấy nhỏ nhất, và B nhận trọng số 1 − w.'
    assert chon == {(0, 2), (2, 0)}, f'Quét trọng số chỉ chọn được hai đầu, hàm đang cho {chon}.'
    chon = duoc_chon([(0, 2), (0.9, 0.9), (2, 0)], ws)
    assert (0.9, 0.9) in chon, 'Với phương án giữa là (0,9; 0,9), ở w = 0,5 nó cho 0,9, nhỏ hơn 1 của hai đầu, nên phải được chọn.'
#% note
# Cả ba phương án đều là Pareto, nhưng quét 101 trọng số chỉ chọn được hai đầu. Phương án giữa cân bằng nhất lại là thứ tổng tuyến tính không bao giờ với tới, vì tập phương án không lồi.
#% wrong | đòi q khác p
def troi_hon(q, p):
    return q[0] <= p[0] and q[1] <= p[1]
def pareto(ps):
    return [p for p in ps if not any(troi_hon(q, p) for q in ps)]
def duoc_chon(ps, ws):
    return {min(ps, key=lambda p: w * p[0] + (1 - w) * p[1]) for w in ws}
#% wrong | tốt hơn ở cả hai loss
def troi_hon(q, p):
    return q[0] < p[0] and q[1] < p[1]
def pareto(ps):
    return [p for p in ps if not any(troi_hon(q, p) for q in ps)]
def duoc_chon(ps, ws):
    return {min(ps, key=lambda p: w * p[0] + (1 - w) * p[1]) for w in ws}
#% wrong | lấy nhỏ nhất
def troi_hon(q, p):
    return q[0] <= p[0] and q[1] <= p[1] and q != p
def pareto(ps):
    return [p for p in ps if not any(troi_hon(q, p) for q in ps)]
def duoc_chon(ps, ws):
    return {max(ps, key=lambda p: w * p[0] + (1 - w) * p[1]) for w in ws}
