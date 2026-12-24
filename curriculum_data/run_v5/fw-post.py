#: FW3.4 | 12 phút | Viết hàm thưởng mà mô hình khó lách
#
# `GRPOTrainer` gọi hàm thưởng của bạn với một loạt câu trả lời (`completions`), kèm cột `gold` của dataset: `gold[i]` là đáp án chuẩn cho câu trả lời thứ `i`. Các cột khác đi vào `kwargs`. Hãy trả về một danh sách điểm, mỗi câu một số: `1.0` nếu đúng, `0.0` nếu không.
#
# Một câu chỉ được điểm khi thỏa cả ba điều:
#
# - Có **đúng một** thẻ dạng `<answer>72</answer>`.
# - Thẻ ấy nằm ở **cuối câu**, sau nó chỉ còn khoảng trắng.
# - Phần nằm trong thẻ, sau khi bỏ khoảng trắng thừa, trùng với đáp án chuẩn.
#% starter
import re

def thuong_dap_an(completions, gold, **kwargs):
    diem = []
    for i, cau in enumerate(completions):
        # 1. Lấy mọi đáp án nằm trong thẻ: một danh sách các chuỗi.
        trong_the = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
        # 2. Có đúng một thẻ, và câu kết thúc ngay sau thẻ đó không?
        hop_le = ...
        # 3. Nếu hợp lệ, so đáp án với đáp án chuẩn của chính câu này.
        diem.append(...)
    return diem

cac_cau = ['9 nhân 8 là 72. <answer>72</answer>',
           'Kết quả là 72 nhưng mình ghi <answer>70</answer>',
           '<answer>72</answer> hoặc <answer>73</answer>',
           'Đáp án là 72']
print(thuong_dap_an(cac_cau, gold=['72', '72', '72', '72']))
#% solution
import re

def thuong_dap_an(completions, gold, **kwargs):
    diem = []
    for i, cau in enumerate(completions):
        trong_the = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
        hop_le = len(trong_the) == 1 and cau.strip().endswith('</answer>')
        dung = hop_le and trong_the[0].strip() == gold[i]
        diem.append(1.0 if dung else 0.0)
    return diem

cac_cau = ['9 nhân 8 là 72. <answer>72</answer>',
           'Kết quả là 72 nhưng mình ghi <answer>70</answer>',
           '<answer>72</answer> hoặc <answer>73</answer>',
           'Đáp án là 72']
print(thuong_dap_an(cac_cau, gold=['72', '72', '72', '72']))
#% checks
def cham(cau, gold):
    ra = thuong_dap_an(completions=cau, gold=gold, prompts=['đề'] * len(cau), nguon=['x'] * len(cau))
    assert ra is not None and ra is not ..., 'Hàm chưa trả về danh sách điểm.'
    assert len(ra) == len(cau), f'Có {len(cau)} câu trả lời nhưng hàm trả về {len(ra)} điểm.'
    assert not any(x is None or x is ... for x in ra), 'Vẫn còn chỗ `...` chưa điền, nên có câu chưa nhận được điểm.'
    return [float(x) for x in ra]

def check_co_ban():
    "Một câu đúng, một câu sai"
    ra = cham(['Vậy là <answer>5</answer>', 'Vậy là <answer>6</answer>'], ['5', '5'])
    assert ra != [0, 1], 'Bạn đang thưởng cho câu sai và bỏ qua câu đúng.'
    assert ra == [1, 0], f'Câu đầu đúng, câu sau sai, nên điểm phải là 1 và 0. Hàm đang cho {so(ra[0])} và {so(ra[1])}.'
    assert cham(['Vậy là <answer> 12 </answer>\n'], ['12']) == [1], 'Câu này đúng, chỉ thừa vài khoảng trắng trong thẻ và ở cuối câu. Hãy bỏ khoảng trắng trước khi so.'

def check_dung_cau():
    "Mỗi câu dùng đáp án của chính nó"
    ra = cham(['<answer>5</answer>', '<answer>5</answer>', '<answer>8</answer>'], ['5', '7', '8'])
    assert ra != [1, 1, 0], 'Mọi câu đang bị chấm theo đáp án của câu đầu tiên. Batch có nhiều đề, nên câu thứ i phải so với gold[i].'
    assert ra == [1, 0, 1], 'Có câu bị chấm bằng đáp án của câu khác. Câu thứ i phải so với gold[i].'

def check_lach():
    "Những câu cố tình lách"
    assert cham(['Mình nghĩ là 72. <answer>70</answer>'], ['72']) == [0], 'Số 72 chỉ xuất hiện trong phần suy luận, còn đáp án ghi 70, vậy mà câu này được điểm. Chỉ xét phần nằm trong thẻ.'
    assert cham(['<answer>172</answer>'], ['72']) == [0], 'Đáp án 172 được tính là đúng khi đáp án chuẩn là 72. Phải so bằng nhau, đừng hỏi "có chứa" hay không.'
    assert cham(['<answer>72</answer> <answer>73</answer>'], ['72']) == [0], 'Câu ghi hai đáp án vẫn được điểm nhờ thẻ đầu. Mô hình sẽ học cách liệt kê nhiều số để cầu may.'
    assert cham(['<answer>73</answer> <answer>72</answer>'], ['72']) == [0], 'Câu ghi hai đáp án vẫn được điểm nhờ thẻ cuối. Mô hình sẽ học cách liệt kê nhiều số để cầu may.'
    assert cham(['<answer>72</answer> mà khoan, để mình tính lại'], ['72']) == [0], 'Sau thẻ vẫn còn chữ mà câu này được điểm. Thẻ phải nằm ở cuối câu.'
    assert cham(['Tính xong rồi, <answer>72'], ['72']) == [0], 'Câu bị cắt trước khi đóng thẻ mà vẫn được điểm.'
#% note
# Trong khung, chỉ câu đầu tiên được điểm. Mỗi quy tắc bạn vừa viết chặn một cách lách mà mô hình có thể tự tìm ra sau vài trăm bước, vì nó được thưởng cho điểm số chứ không cho ý định của bạn.
#% wrong | Mọi câu đang bị chấm theo đáp án của câu đầu tiên
import re
def thuong_dap_an(completions, gold, **kwargs):
    ra = []
    for cau in completions:
        the = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
        ra.append(float(len(the) == 1 and cau.strip().endswith('</answer>') and the[0].strip() == gold[0]))
    return ra
#% wrong | chỉ xuất hiện trong phần suy luận
def thuong_dap_an(completions, gold, **kwargs):
    return [float(g in cau) for cau, g in zip(completions, gold)]
#% wrong | nhờ thẻ cuối
import re
def thuong_dap_an(completions, gold, **kwargs):
    ra = []
    for cau, g in zip(completions, gold):
        the = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
        ra.append(float(bool(the) and the[-1].strip() == g))
    return ra
#% wrong | Thẻ phải nằm ở cuối câu
import re
def thuong_dap_an(completions, gold, **kwargs):
    ra = []
    for cau, g in zip(completions, gold):
        the = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
        ra.append(float(len(the) == 1 and the[0].strip() == g))
    return ra
