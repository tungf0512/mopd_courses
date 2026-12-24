#: HF4.3 | 10 phút | Gắn reward cho từng token trong một batch có padding
#
# Mỗi hàng của batch là một câu trả lời, được độn cho cùng độ dài. `mat_na[i][t]` bằng 1 ở token do policy sinh ra, bằng 0 ở padding. `k[i][t]` là phí KL ước lượng ở từng ô; ở ô padding nó là số rác, không được dùng.
#
# Viết `reward_token(k, mat_na, S, beta)` trả về reward từng ô theo $r_t=-\beta k_t+\mathbf 1\{t=T-1\}\,S$, trong đó $T$ là độ dài **thật** của câu đó và `S[i]` là điểm reward model cho câu $i$. Ô padding nhận reward 0.
#% starter
def reward_token(k, mat_na, S, beta):
    ket_qua = []
    for i in range(len(k)):
        hang = []
        # 1. Tìm vị trí token thật cuối cùng của câu i.
        # 2. Với mỗi ô: padding thì 0; còn lại thì trừ phí KL,
        #    và cộng S[i] nếu đó là token thật cuối cùng.
        ...
        ket_qua.append(hang)
    return ket_qua

print(reward_token([[0.2, -0.1]], [[1, 1]], [1.0], 0.5))
print(reward_token([[0.2, 0.4, 0.9]], [[1, 1, 0]], [1.0], 0.5))
#% solution
def reward_token(k, mat_na, S, beta):
    ket_qua = []
    for i in range(len(k)):
        hang = []
        cuoi = max(t for t in range(len(k[i])) if mat_na[i][t] == 1)
        for t in range(len(k[i])):
            if mat_na[i][t] == 0:
                hang.append(0.0)
                continue
            r = -beta * k[i][t]
            if t == cuoi:
                r += S[i]
            hang.append(r)
        ket_qua.append(hang)
    return ket_qua

print(reward_token([[0.2, -0.1]], [[1, 1]], [1.0], 0.5))
print(reward_token([[0.2, 0.4, 0.9]], [[1, 1, 0]], [1.0], 0.5))
#% checks
def check_mot_cau():
    "Một câu không có padding"
    r = reward_token([[0.4, -0.2]], [[1, 1]], [2.0], 0.5)
    assert r is not None and r is not ... and len(r) == 1 and len(r[0]) == 2, 'Hàm phải trả về một hàng gồm hai reward. Hãy điền vào chỗ `...` để thêm reward của từng ô vào `hang`.'
    assert not gan(r[0], [0.2, 1.9]), 'Phí KL đang bị cộng vào. Reward là trừ beta nhân k.'
    assert not gan(r[0], [-0.4, 2.2]), 'Bạn quên nhân phí KL với beta.'
    assert not gan(r[0], [1.8, 2.1]), 'Điểm S đang được cộng cho mọi token. Nó chỉ gắn vào token cuối.'
    assert gan(r[0], [-0.2, 2.1]), f'Với k = [0,4; −0,2], beta = 0,5, S = 2 phải được [−0,2; 2,1], hàm đang cho {r[0]}.'

def check_padding():
    "Batch có padding"
    k = [[0.4, 0.2, 0.3], [0.1, 0.5, 0.7]]
    m = [[1, 1, 1], [1, 1, 0]]
    r = reward_token(k, m, [2.0, -1.0], 0.1)
    assert len(r) == 2 and all(len(h) == 3 for h in r), 'Mỗi hàng phải giữ đủ 3 ô, kể cả ô padding.'
    assert gan(r[0], [-0.04, -0.02, 1.97]), f'Câu đầu không có padding phải được [−0,04; −0,02; 1,97], hàm đang cho {r[0]}.'
    assert not gan(r[1][2], -1.07) and not gan(r[1][2], -1.0), 'Điểm S của câu hai đang nằm ở cột cuối, một ô padding. Token thật cuối của câu hai ở cột thứ hai.'
    assert not gan(r[1][2], -0.07), 'Ô padding đang bị trừ phí KL. Phí KL ở padding là số rác, ô đó phải bằng 0.'
    assert gan(r[1], [-0.01, -1.05, 0.0]), f'Câu hai phải được [−0,01; −1,05; 0], hàm đang cho {r[1]}.'
#% note
# Lệch một ô thì mọi tensor vẫn đúng kích thước, nhưng điểm $S$ rơi vào padding và câu ngắn không bao giờ được thưởng. Đây là lỗi nối, không phải lỗi công thức.
#% wrong | đang nằm ở cột cuối
def reward_token(k, mat_na, S, beta):
    ket_qua = []
    for i in range(len(k)):
        hang = []
        for t in range(len(k[i])):
            r = -beta * k[i][t] if mat_na[i][t] else 0.0
            if t == len(k[i]) - 1:
                r += S[i]
            hang.append(r)
        ket_qua.append(hang)
    return ket_qua
#% wrong | Ô padding đang bị trừ phí KL
def reward_token(k, mat_na, S, beta):
    ket_qua = []
    for i in range(len(k)):
        cuoi = max(t for t in range(len(k[i])) if mat_na[i][t] == 1)
        ket_qua.append([-beta * k[i][t] + (S[i] if t == cuoi else 0.0) for t in range(len(k[i]))])
    return ket_qua
#% wrong | Phí KL đang bị cộng vào
def reward_token(k, mat_na, S, beta):
    ket_qua = []
    for i in range(len(k)):
        cuoi = max(t for t in range(len(k[i])) if mat_na[i][t] == 1)
        ket_qua.append([(beta * k[i][t] + (S[i] if t == cuoi else 0.0)) if mat_na[i][t] else 0.0 for t in range(len(k[i]))])
    return ket_qua
