"""OV11: đi qua cây quyết định với 20 USD. Giá và số đo là đồ chơi tự đặt."""

DE, CAU, TOKEN = 2000, 8, 1500      # số đề, số câu mỗi đề, token mỗi câu (kể cả đề)
GIA_VIET, GIA_CHAM = 10, 50         # xu (1/100 USD) cho một triệu token
NGAN_SACH = 2000                    # xu


def usd(xu):
    return f'{int(xu + 0.5) // 100},{int(xu + 0.5) % 100:02d} USD'


def so(x, n=1):
    return f'{x:.{n}f}'.replace('.', ',')


print('--- Lịch sử trôi xa dần (mỗi lượt lạc với xác suất 0,2) ---')
for luot in range(1, 7):
    print(f'Trước lượt {luot}: còn nguyên {so(0.8 ** (luot - 1), 2)}')

print('\n--- Chi phí ---')
trieu = DE * CAU * TOKEN / 1e6
print('Một lượt:', so(trieu), 'triệu token')
print('OPD thường, 5 lượt      :', usd(5 * trieu * (GIA_VIET + GIA_CHAM)))
a = trieu * (GIA_VIET + GIA_CHAM)
print('Kế hoạch A, câu cố định :', usd(a))
hon_hop = int(DE * 0.55)
trieu_b = hon_hop * TOKEN / 1e6
print(f'Đề có cả đúng lẫn sai   : {hon_hop} đề, chấm {so(trieu_b, 2)} triệu token = {so(100 * trieu_b / trieu)}% của A')
print('Tiền chấm của B         :', usd(trieu_b * GIA_CHAM))
print('Kế hoạch B, cả viết     :', usd(trieu * GIA_VIET + trieu_b * GIA_CHAM))
print('Chạy cả A và B          :', usd(a), '(B dùng lại điểm đã chấm), còn dư', usd(NGAN_SACH - a))
print('A có nhiều câu hơn B    :', so(DE * CAU / hon_hop), 'lần')

print('\n--- Bộ chấm cho qua nhầm 2% câu sai ---')
for dung in (0.35, 0.02):
    nham = (1 - dung) * 0.02
    print(f'Student đúng {so(100 * dung, 0)}%: trong các câu được cho qua, {so(100 * nham / (nham + dung))}% là câu sai')
