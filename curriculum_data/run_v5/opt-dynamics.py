#: OP1.3 | 12 phút | Momentum cứu hướng phẳng nhanh tới đâu?
#
# Trên hàm bậc hai có độ cong $\lambda$, heavy-ball co $\theta$ sau mỗi bước theo nghiệm lớn nhất (về độ lớn) của
#
# $$r^2-(1+\beta-\eta\lambda)\,r+\beta=0$$
#
# Gọi số đó là **tốc độ co**: nhỏ hơn 1 thì hội tụ, càng nhỏ càng nhanh; từ 1 trở lên thì phân kỳ. Nghiệm có thể là số phức, khi đó độ lớn là mô-đun của nó.
#
# Viết hai hàm:
#
# - `toc_do_co(beta, eta_lambda)` trả về độ lớn của nghiệm lớn nhất.
# - `beta_tot_nhat(eta_lambda, cac_beta)` trả về giá trị $\beta$ trong danh sách cho tốc độ co nhỏ nhất.
#
# Gợi ý: `np.roots([a, b, c])` cho nghiệm của $ar^2+br+c=0$.
#% starter
import numpy as np

def toc_do_co(beta, eta_lambda):
    # Lập ba hệ số của phương trình, tìm nghiệm, rồi lấy độ lớn lớn nhất.
    return ...

def beta_tot_nhat(eta_lambda, cac_beta):
    # Tính tốc độ co cho từng beta và trả về beta cho tốc độ nhỏ nhất.
    return ...

# Một hướng rất phẳng: eta * lambda = 0,01.
print("gradient descent thường:", toc_do_co(0.0, 0.01))
cac_beta = np.linspace(0, 0.99, 100)
b = beta_tot_nhat(0.01, cac_beta)
print("beta tốt nhất:", b, "tốc độ co:", toc_do_co(b, 0.01) if b is not ... else ...)
#% solution
import numpy as np

def toc_do_co(beta, eta_lambda):
    nghiem = np.roots([1, -(1 + beta - eta_lambda), beta])
    return float(max(abs(nghiem)))

def beta_tot_nhat(eta_lambda, cac_beta):
    toc_do = [toc_do_co(b, eta_lambda) for b in cac_beta]
    return float(cac_beta[int(np.argmin(toc_do))])

print("gradient descent thường:", toc_do_co(0.0, 0.01))
cac_beta = np.linspace(0, 0.99, 100)
b = beta_tot_nhat(0.01, cac_beta)
print("beta tốt nhất:", round(b, 2), "tốc độ co:", round(toc_do_co(b, 0.01), 4))
#% checks
import numpy as _np

def check_khong_momentum():
    "Không có momentum"
    x = toc_do_co(0.0, 0.5)
    assert x is not None and x is not ..., '`toc_do_co` chưa trả về gì. Hãy điền vào chỗ `...` đầu tiên.'
    assert gan(x, 0.5), f'Với beta = 0, phương trình chỉ còn nghiệm 1 − ηλ = 0,5, đúng như gradient descent thường. Hàm đang cho {so(x)}.'
    y = toc_do_co(0.5, 3.5)
    assert y >= 1, f'Với beta = 0,5 và ηλ = 3,5, vượt giới hạn 2(1 + beta) = 3, phải phân kỳ (tốc độ co ít nhất 1). Hàm đang cho {so(y)}. Bạn có lấy độ lớn của nghiệm không?'

def check_nghiem_phuc():
    "Nghiệm phức"
    x = toc_do_co(0.9, 0.1)
    assert not gan(x, 1.8, 1e-6), 'Hàm cho 1,8. Có vẻ phương trình thiếu hằng số beta ở cuối, nên một nghiệm bằng 0 và nghiệm kia bằng 1 + beta − ηλ.'
    assert not gan(x, 0.9, 1e-6), 'Hàm cho 0,9, đúng bằng phần thực của hai nghiệm phức. Độ lớn của số phức là mô-đun, dùng abs.'
    assert gan(x, 0.9 ** 0.5, 1e-6), f'Với beta = 0,9 và ηλ = 0,1, hai nghiệm phức có độ lớn căn của 0,9 ≈ 0,9487. Hàm đang cho {so(x)}.'

def check_beta_tot_nhat():
    "Chọn beta tốt nhất"
    cac_beta = _np.linspace(0, 0.99, 100)
    b = beta_tot_nhat(0.04, cac_beta)
    assert b is not None and b is not ..., '`beta_tot_nhat` chưa trả về gì.'
    assert not gan(b, 0.8, 1e-6), 'Hàm trả về 0,8. Đó là tốc độ co tốt nhất; đề hỏi giá trị beta cho tốc độ ấy.'
    assert not gan(b, 0.99, 1e-9), 'Hàm trả về beta lớn nhất trong danh sách. Bạn đang lấy tốc độ co lớn nhất thay vì nhỏ nhất?'
    assert not gan(b, 0.0, 1e-9), 'Hàm trả về beta = 0. Với ηλ = 0,04, có beta cho tốc độ co nhỏ hơn hẳn 0,96 của gradient descent.'
    assert gan(b, 0.64, 1e-6), f'Với ηλ = 0,04, beta tốt nhất là 0,64, cho tốc độ co 0,8 thay vì 0,96. Hàm đang cho {so(b)}.'
#% note
# Ở hướng phẳng với $\eta\lambda=0{,}01$, gradient descent co mỗi bước còn $0{,}99$; momentum với $\beta=0{,}81$ co còn $0{,}9$. Để giảm sai số đi một nửa, cần khoảng 69 bước thay vì 7. Đổi lại, $\beta$ tốt nhất phụ thuộc độ cong, và một mạng thật có rất nhiều độ cong khác nhau.
#% wrong | lấy độ lớn của nghiệm
import numpy as np
def toc_do_co(beta, eta_lambda):
    return float(max(np.roots([1, -(1 + beta - eta_lambda), beta]).real))
def beta_tot_nhat(eta_lambda, cac_beta):
    return float(cac_beta[int(np.argmin([toc_do_co(b, eta_lambda) for b in cac_beta]))])
#% wrong | thiếu hằng số beta
import numpy as np
def toc_do_co(beta, eta_lambda):
    return float(max(abs(np.roots([1, -(1 + beta - eta_lambda), 0]))))
def beta_tot_nhat(eta_lambda, cac_beta):
    return float(cac_beta[int(np.argmin([toc_do_co(b, eta_lambda) for b in cac_beta]))])
#% wrong | đề hỏi giá trị beta
import numpy as np
def toc_do_co(beta, eta_lambda):
    return float(max(abs(np.roots([1, -(1 + beta - eta_lambda), beta]))))
def beta_tot_nhat(eta_lambda, cac_beta):
    return float(min(toc_do_co(b, eta_lambda) for b in cac_beta))
#% wrong | lớn nhất thay vì nhỏ nhất
import numpy as np
def toc_do_co(beta, eta_lambda):
    return float(max(abs(np.roots([1, -(1 + beta - eta_lambda), beta]))))
def beta_tot_nhat(eta_lambda, cac_beta):
    return float(cac_beta[int(np.argmax([toc_do_co(b, eta_lambda) for b in cac_beta]))])
