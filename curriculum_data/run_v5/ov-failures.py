#: OV10.5 | 10 phút | Chấm việc dừng cho đúng
#
# Student và teacher có thể dừng bằng hai token khác nhau. Bạn sẽ viết lại chỗ chấm để hai token dừng được tính là một hành động.
#
# Mỗi phân phối là một từ điển, ví dụ `{'A': 0.8, 'B': 1e-11, 'tiep': 0.2}`. Tập `dung` gồm các token cùng có nghĩa "dừng".
#
# - Viết `diem(p, q, y, dung)`: điểm của token $y$ mà student vừa viết, tức $\ln$ của xác suất teacher chia cho xác suất student. Nếu $y$ nằm trong `dung`, dùng tổng xác suất của cả tập ở **cả hai** mô hình. Nếu không, chấm riêng $y$.
# - Viết `viet_thua(p, dung)`: số token viết thừa trung bình $(1-s)/s$, với $s$ là tổng xác suất dừng của student.
#
# Gọi `diem` với `dung={'A'}` là cách chấm cũ, với `dung={'A', 'B'}` là cách gộp.
#% starter
import math

def diem(p, q, y, dung):
    # Nếu y là token dừng: gộp cả tập dung ở p và ở q rồi mới lấy log tỉ số.
    # Nếu không: chấm riêng y.
    ...

def viet_thua(p, dung):
    # s là tổng xác suất student dành cho các token dừng.
    ...

student = {'A': 0.8, 'B': 1e-11, 'tiep': 0.2}
teacher = {'A': 0.001, 'B': 0.899, 'tiep': 0.1}
print('chấm riêng A :', diem(student, teacher, 'A', {'A'}))
print('gộp A và B   :', diem(student, teacher, 'A', {'A', 'B'}))
print('viết thừa    :', viet_thua(student, {'A', 'B'}))
#% solution
import math

def diem(p, q, y, dung):
    if y in dung:
        cua_student = sum(p[v] for v in dung)
        cua_teacher = sum(q[v] for v in dung)
    else:
        cua_student, cua_teacher = p[y], q[y]
    return math.log(cua_teacher / cua_student)

def viet_thua(p, dung):
    s = sum(p[v] for v in dung)
    return (1 - s) / s

student = {'A': 0.8, 'B': 1e-11, 'tiep': 0.2}
teacher = {'A': 0.001, 'B': 0.899, 'tiep': 0.1}
print('chấm riêng A :', diem(student, teacher, 'A', {'A'}))
print('gộp A và B   :', diem(student, teacher, 'A', {'A', 'B'}))
print('viết thừa    :', viet_thua(student, {'A', 'B'}))
#% checks
import math

P = {'A': 0.5, 'B': 0.1, 'tiep': 0.4}
Q = {'A': 0.05, 'B': 0.7, 'tiep': 0.25}

def check_rieng():
    "Chấm riêng một token"
    v = diem(P, Q, 'tiep', {'A', 'B'})
    assert v is not None and v is not ..., 'diem chưa trả về gì. Bạn đã thay chỗ `...` chưa?'
    dung = math.log(0.25 / 0.4)
    assert not gan(v, -dung), 'Dấu đang ngược. Teacher cho token này ít hơn student thì điểm phải âm, nên xác suất teacher nằm ở tử số.'
    assert not gan(v, math.log(0.75 / 0.6)), 'Token "tiep" không phải token dừng mà bạn vẫn gộp. Chỉ gộp khi y nằm trong tập dung.'
    assert gan(v, dung), f'Điểm của "tiep" phải khoảng {so(dung, 4)}, hàm đang cho {so(v, 4)}.'

def check_gop():
    "Gộp hai token dừng"
    v = diem(P, Q, 'A', {'A', 'B'})
    dung = math.log(0.75 / 0.6)
    assert not gan(v, math.log(0.05 / 0.5)), 'Bạn vẫn chấm riêng A. Khi A nằm trong tập dung, hãy cộng xác suất của mọi token trong tập.'
    assert not gan(v, math.log(0.75 / 0.5)), 'Bạn mới gộp phía teacher. Student cũng có thể dừng bằng B, nên phía student cũng phải cộng cả tập.'
    assert not gan(v, math.log(0.05 / 0.5) + math.log(0.7 / 0.1)), 'Bạn đã cộng hai log-tỉ số. Phải cộng xác suất trước, rồi mới lấy log một lần.'
    assert gan(v, dung), f'Điểm sau khi gộp phải khoảng {so(dung, 4)}, hàm đang cho {so(v, 4)}.'
    assert gan(diem(P, Q, 'B', {'A', 'B'}), dung), 'Dừng bằng B phải nhận cùng điểm với dừng bằng A, vì cả hai là một hành động.'
    assert gan(diem(P, Q, 'A', {'A'}), math.log(0.1)), 'Khi tập dung chỉ có A, kết quả phải trở về cách chấm riêng A.'

def check_thua():
    "Đếm token viết thừa"
    v = viet_thua({'A': 0.03, 'B': 0.01, 'tiep': 0.96}, {'A', 'B'})
    assert v is not None and v is not ..., 'viet_thua chưa trả về gì.'
    assert not gan(v, 25), 'Con số 25 là 1/s, đã tính cả token dừng. Token viết thừa là những token đứng trước nó.'
    assert not gan(v, 0.97 / 0.03), 'Bạn mới lấy xác suất của A. Gặp B máy cũng dừng, nên s phải cộng cả tập.'
    assert gan(v, 24), f'Với s = 0,04, số token viết thừa trung bình phải là 24, hàm đang cho {so(v, 3)}.'
#% note
# Cùng một student, cùng một teacher: chấm riêng thì việc dừng bị trừ $6{,}68$, gộp lại thì được cộng $0{,}12$. Trước khi gộp ở hệ thống thật, hãy chắc rằng các token trong tập thật sự cùng nghĩa.
#% wrong | gộp phía teacher
import math
def diem(p, q, y, dung):
    if y in dung:
        return math.log(sum(q[v] for v in dung) / p[y])
    return math.log(q[y] / p[y])
def viet_thua(p, dung):
    s = sum(p[v] for v in dung)
    return (1 - s) / s
#% wrong | chấm riêng A
import math
def diem(p, q, y, dung):
    return math.log(q[y] / p[y])
def viet_thua(p, dung):
    s = sum(p[v] for v in dung)
    return (1 - s) / s
#% wrong | đã tính cả token dừng
import math
def diem(p, q, y, dung):
    if y in dung:
        return math.log(sum(q[v] for v in dung) / sum(p[v] for v in dung))
    return math.log(q[y] / p[y])
def viet_thua(p, dung):
    return 1 / sum(p[v] for v in dung)
