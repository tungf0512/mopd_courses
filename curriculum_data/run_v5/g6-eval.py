#: A6.7 | 10 phút | Độ tin cậy của cả một bộ nhiệm vụ
#
# Bạn có nhật ký của một agent: mỗi nhiệm vụ là một danh sách các lần chạy, 1 là thành công, 0 là hỏng. Hãy viết hàm ước lượng $\text{pass}^k$ của cả bộ:
#
# - Với từng nhiệm vụ, dùng ước lượng không thiên lệch $\binom{c}{k}/\binom{n}{k}$, trong đó $n$ là số lần chạy và $c$ là số lần thành công của nhiệm vụ ấy.
# - Sau đó lấy trung bình trên các nhiệm vụ. Số lần chạy của các nhiệm vụ có thể khác nhau, nhưng luôn ít nhất bằng $k$.
#
# `math.comb(c, k)` tính $\binom{c}{k}$, và tự trả về 0 khi $c<k$.
#% starter
from math import comb

def pass_mu_k(nhat_ky, k):
    # 1. Với mỗi nhiệm vụ, đếm n và c rồi tính ước lượng.
    # 2. Lấy trung bình trên các nhiệm vụ.
    return ...

# Hai agent cùng thành công trung bình một nửa số lần chạy.
chac_chan = [[1] * 8, [1] * 8, [0] * 8, [0] * 8]
tung_xu = [[1, 0] * 4, [0, 1] * 4, [1, 1, 0, 0] * 2, [0, 0, 1, 1] * 2]
for k in [1, 2, 4]:
    print(k, pass_mu_k(chac_chan, k), pass_mu_k(tung_xu, k))
#% solution
from math import comb

def pass_mu_k(nhat_ky, k):
    tong = 0
    for lan_chay in nhat_ky:
        n, c = len(lan_chay), sum(lan_chay)
        tong += comb(c, k) / comb(n, k)
    return tong / len(nhat_ky)

# Hai agent cùng thành công trung bình một nửa số lần chạy.
chac_chan = [[1] * 8, [1] * 8, [0] * 8, [0] * 8]
tung_xu = [[1, 0] * 4, [0, 1] * 4, [1, 1, 0, 0] * 2, [0, 0, 1, 1] * 2]
for k in [1, 2, 4]:
    print(k, pass_mu_k(chac_chan, k), pass_mu_k(tung_xu, k))
#% checks
from math import comb

def check_mot_nhiem_vu():
    "Một nhiệm vụ, 6 lần thành công trong 8 lần chạy"
    p = pass_mu_k([[1, 1, 1, 0, 1, 1, 0, 1]], 2)
    assert p is not None and p is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(p, 27 / 28), 'Hàm cho 0,9643. Đó là pass@2, chỉ cần ít nhất một lần thành công. Ở đây cả hai lần đều phải thành công.'
    assert not gan(p, .5625), 'Hàm cho 0,5625, tức là lấy tỉ lệ c/n rồi mũ k. Cách này cho số cao hơn sự thật về trung bình, hãy dùng công thức đếm tổ hợp.'
    assert not gan(p, .75), 'Hàm cho 0,75, mới là tỉ lệ thành công của một lần chạy. Bạn chưa dùng tới k.'
    assert gan(p, 15 / 28), f'Có 15 cách bốc hai lần cùng thành công trên 28 cách bốc, nên kết quả là 0,5357. Hàm đang cho {so(p)}.'

def check_nhieu_nhiem_vu():
    "Tính riêng từng nhiệm vụ rồi mới lấy trung bình"
    p = pass_mu_k([[1] * 8, [0] * 8], 4)
    assert not gan(p, comb(8, 4) / comb(16, 4)), 'Hàm cho 0,0385. Bạn đã gộp mọi lần chạy của hai nhiệm vụ thành một đống, nên bốc trúng cả những lần hỏng của nhiệm vụ khác.'
    assert not gan(p, .5 ** 4) and not gan(p, 1 / 70), f'Hàm cho {so(p)}. Bạn đã lấy trung bình tỉ lệ thành công trước rồi mới tính pass^k. Thứ tự phải ngược lại.'
    assert not gan(p, 1), 'Hàm cho 1. Có vẻ bạn mới cộng các nhiệm vụ lại mà chưa chia cho số nhiệm vụ.'
    assert gan(p, .5), f'Một nhiệm vụ luôn được, một nhiệm vụ không bao giờ được, nên trung bình là 0,5. Hàm đang cho {so(p)}.'

def check_so_lan_khac_nhau():
    "Mỗi nhiệm vụ chạy một số lần khác nhau"
    p = pass_mu_k([[1, 1, 1, 0], [1] * 9 + [0]], 3)
    assert gan(p, (1 / 4 + 84 / 120) / 2), f'Nhiệm vụ đầu có n = 4, nhiệm vụ sau có n = 10, kết quả phải là 0,475. Hàm đang cho {so(p)}. Bạn có dùng chung một n cho cả hai không?'
#% note
# Cả hai agent đều có $\text{pass}^1=0{,}5$. Ở $k=4$, agent chắc chắn vẫn giữ $0{,}5$, còn agent tung xu chỉ còn khoảng $0{,}014$. Trung bình che mất khác biệt ấy, chạy lặp lại từng nhiệm vụ mới làm nó hiện ra.
#% wrong | thành một đống
from math import comb
def pass_mu_k(nhat_ky, k):
    moi_lan = [x for lan_chay in nhat_ky for x in lan_chay]
    return comb(sum(moi_lan), k) / comb(len(moi_lan), k)
#% wrong | rồi mũ k
def pass_mu_k(nhat_ky, k):
    return sum((sum(l) / len(l)) ** k for l in nhat_ky) / len(nhat_ky)
#% wrong | Đó là pass@2
from math import comb
def pass_mu_k(nhat_ky, k):
    return sum(1 - comb(len(l) - sum(l), k) / comb(len(l), k) for l in nhat_ky) / len(nhat_ky)
#% wrong | dùng chung một n
from math import comb
def pass_mu_k(nhat_ky, k):
    n = len(nhat_ky[0])
    return sum(comb(sum(l), k) / comb(n, k) for l in nhat_ky) / len(nhat_ky)
