"""Kiểm tra bài làm của từng chặng, và nói bằng lời chỗ nào chưa đúng.

    python check.py            mọi chặng
    python check.py 2          chỉ chặng 2
    python check.py 2 --solution   kiểm tra lời giải thay vì bài làm
"""

import math
import sys

import torch
from torch.nn import functional as F

from common import CONTEXT, PAD, PROMPT, VOCAB, batch_of, problems
from steps import NAMES, load


def near(a, b, limit=1e-5):
    return a.shape == b.shape and bool(torch.isfinite(a).all()) and bool((a - b).abs().max() < limit)


def filled(value, name):
    assert value is not None and value is not ..., f'{name} chưa trả về gì. Còn chỗ `...` nào chưa điền không?'
    return value


def step1(m):
    torch.manual_seed(0)
    logits, targets = torch.randn(3, 5, VOCAB), torch.randint(0, VOCAB, (3, 5))
    got = filled(m.log_softmax(logits), 'log_softmax')
    assert got.shape == logits.shape, f'log_softmax phải giữ nguyên cỡ {tuple(logits.shape)}, đang là {tuple(got.shape)}.'
    total = got.exp().sum(-1)
    assert near(total, torch.ones(3, 5)), f'Xác suất ở mỗi vị trí phải cộng lại bằng 1, đang là {total[0, 0]:.3f}. Bạn cộng theo chiều cuối chưa?'
    assert near(got, F.log_softmax(logits, -1)), 'Tổng xác suất đã bằng 1, nhưng từng giá trị chưa khớp với log của softmax.'
    big = m.log_softmax(torch.tensor([1000., 0.]))
    assert torch.isfinite(big).all(), 'Với logit bằng 1000 thì exp bị tràn số. Hãy trừ số lớn nhất của mỗi hàng trước khi lấy exp.'
    mask = torch.tensor([[1., 1, 1, 1, 1], [1, 1, 0, 0, 0], [1, 0, 0, 0, 0]])
    got = filled(m.cross_entropy(logits, targets, mask), 'cross_entropy')
    each = F.cross_entropy(logits.flatten(0, 1), targets.flatten(), reduction='none').view(3, 5)
    assert got.dim() == 0, f'Loss phải là một con số, đang có cỡ {tuple(got.shape)}.'
    assert not near(got, -(each * mask).sum() / mask.sum()), 'Loss đang bị âm. Bạn quên đổi dấu log-xác suất.'
    assert not near(got, each.mean()), 'Bạn đang lấy trung bình cả những vị trí có mask bằng 0.'
    assert not near(got, (each * mask).mean()), 'Bạn đã nhân mask nhưng lại chia cho tổng số vị trí. Hãy chia cho số vị trí được chấm.'
    assert near(got, (each * mask).sum() / mask.sum()), f'Loss phải bằng {(each * mask).sum() / mask.sum():.6f}, đang là {got:.6f}.'
    other = torch.randn(3, 5, VOCAB)
    s, t = F.log_softmax(logits, -1), F.log_softmax(other, -1)
    got = filled(m.reverse_kl(logits, other), 'reverse_kl')
    assert got.shape == (3, 5), f'reverse_kl trả về một số cho mỗi vị trí, tức cỡ (3, 5), đang là {tuple(got.shape)}.'
    assert not near(got, (t.exp() * (t - s)).sum(-1)), 'Đây là KL(teacher || student). Chặng này cần chiều ngược lại, lấy trung bình theo student.'
    assert near(got, (s.exp() * (s - t)).sum(-1)), 'reverse_kl chưa khớp. Nhớ nhân với xác suất của student, không phải log-xác suất.'


def step2(m):
    torch.manual_seed(0)
    x, y, mask = filled(m.next_token_batch(torch.tensor([[3, 7, 10, PAD]])), 'next_token_batch')
    assert x.tolist() == [[3, 7, 10]], f'Đầu vào phải bỏ token cuối: [3, 7, 10], đang là {x.tolist()[0]}.'
    assert y.tolist() == [[7, 10, PAD]], f'Đáp án phải bỏ token đầu: [7, 10, {PAD}], đang là {y.tolist()[0]}.'
    assert mask.tolist() == [[1, 1, 0]], f'mask phải là [1, 1, 0]: ký tự đệm không được chấm. Đang là {mask.tolist()[0]}.'
    layer, width = m.Attention(16, 2), 16
    a = torch.randn(1, 6, width)
    b = a.clone()
    b[:, 4:] = torch.randn(1, 2, width)
    with torch.no_grad():
        out, changed = layer(a), layer(b)
        assert near(out[:, :4], changed[:, :4]), 'Đổi token ở vị trí 5 và 6 mà kết quả ở bốn vị trí đầu cũng đổi. Mô hình đang nhìn trộm tương lai: xem lại mask.'
        q, k, v = layer.qkv(a).view(1, 6, 3, 2, 8).permute(2, 0, 3, 1, 4)
        right = layer.out(F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(1, 6, width))
        plain = layer.out(F.scaled_dot_product_attention(q, k, v, is_causal=True, scale=1.0).transpose(1, 2).reshape(1, 6, width))
        assert not near(out, plain, 1e-4), 'Điểm chưa được chia cho căn bậc hai của d.'
        assert near(out, right, 1e-4), 'Mask đã đúng nhưng kết quả attention chưa khớp. Kiểm tra: softmax theo chiều cuối, rồi nhân với v.'
        block = m.Block(16, 2)
        half = a + block.attention(block.norm1(a))
        out = filled(block(a), 'Block')
        assert not near(out, block.mlp(block.norm2(block.attention(block.norm1(a)))), 1e-4), 'Bạn quên cộng dồn: mỗi nhánh phải được cộng vào x, không thay thế x.'
        assert near(out, half + block.mlp(block.norm2(half)), 1e-4), 'Block chưa khớp. MLP phải nhận x sau khi đã cộng attention, và mỗi nhánh dùng norm của riêng nó.'
        assert m.TinyGPT()(torch.randint(0, PAD, (2, CONTEXT))).shape == (2, CONTEXT, VOCAB)


def step3(m):
    row = batch_of([('37+45=', '82'), ('99+21=', '120')])
    mask = filled(m.answer_mask(row[:, 1:]), 'answer_mask')
    assert tuple(mask.shape) == (2, CONTEXT - 1), f'mask phải có cỡ (2, {CONTEXT - 1}), đang là {tuple(mask.shape)}.'
    want = [[0] * (PROMPT - 1) + [1, 1, 1, 0], [0] * (PROMPT - 1) + [1, 1, 1, 1]]
    got = mask.int().tolist()
    assert got[0][PROMPT - 1] == 1, 'Chữ số đầu tiên của đáp án chưa được chấm. Đáp án đã dịch một vị trí so với đầu vào, nên nó nằm ở cột PROMPT - 1.'
    assert not any(got[0][:PROMPT - 1]), 'Một phần của đề vẫn đang được chấm. Mô hình không cần học cách tự ra đề.'
    assert got[0][-1] == 0, 'Ký tự đệm vẫn đang được chấm.'
    assert got[0][PROMPT + 1] == 1, 'Dấu chấm kết thúc phải được chấm, nếu không mô hình không học được lúc nào nên dừng.'
    assert got == want, f'mask của "37+45=82." phải là {want[0]}, đang là {got[0]}.'


def step4(m):
    rows = batch_of([('37+45=', '82'), ('37+45=', '72')])
    points = [filled(m.reward(row, '82'), 'reward') for row in rows]
    assert points == [1, 0], f'Câu "82" phải được 1 điểm và câu "72" được 0 điểm, đang là {points}.'
    unfinished = rows[0].clone()
    unfinished[PROMPT:] = torch.tensor([8, 2, 1, 1])
    assert m.reward(unfinished, '82') == 0, 'Câu chưa viết dấu chấm thì chưa xong, phải được 0 điểm.'
    got = filled(m.advantages(torch.tensor([[1., 0, 0, 0], [1, 1, 1, 1]])), 'advantages')
    assert not torch.isnan(got).any(), 'Nhóm toàn điểm 1 đang cho ra nan, vì 0 chia cho 0. Nhóm ấy phải nhận toàn số 0.'
    assert not near(got[0, 0], torch.tensor(1.5), 1e-3), 'Bạn đang dùng độ lệch chuẩn chia cho G - 1. Hãy đặt unbiased=False.'
    assert near(got, torch.tensor([[3 ** .5] + [-3 ** -.5] * 3, [0.] * 4]), 1e-3), f'Nhóm [1, 0, 0, 0] phải cho [1.732, -0.577, -0.577, -0.577], đang là {[round(v, 3) for v in got[0].tolist()]}.'
    ratio = torch.tensor([[1.3, .9, 5.], [.7, 1.1, 1.]])
    logp, mask, adv = ratio.log().requires_grad_(), torch.tensor([[1., 1, 0], [1, 1, 1]]), torch.tensor([[1.], [-1.]])
    loss = filled(m.clipped_loss(logp, torch.zeros(2, 3), adv, mask), 'clipped_loss')
    want = -(1.2 + .9 - .8 - 1.1 - 1.) / 5
    assert not math.isclose(loss.item(), -want, abs_tol=1e-4), 'Loss đang ngược dấu. Ta muốn làm lớn phần được khen, nên loss là số đối của nó.'
    assert not math.isclose(loss.item(), -(1.3 + .9 - .7 - 1.1 - 1.) / 5, abs_tol=1e-4), 'Phép cắt chưa có tác dụng. Hãy lấy số nhỏ hơn giữa bản chưa cắt và bản đã cắt.'
    assert math.isclose(loss.item(), want, abs_tol=1e-4), f'Loss phải bằng {want:.4f}, đang là {loss.item():.4f}. Token có mask bằng 0 không được tính, và mẫu số là tổng của mask.'


def step5(m):
    plus, minus = torch.zeros(2, 3, PAD), torch.ones(2, 3, PAD)
    got = filled(m.route(['12+34=', '34-12='], plus, minus), 'route')
    assert tuple(got.shape) == (2, 3, PAD), f'route phải trả về cỡ (2, 3, {PAD}), đang là {tuple(got.shape)}.'
    assert not (got[0].mean() == 1 and got[1].mean() == 0), 'Hai teacher đang bị đổi chỗ: đề có dấu + phải nghe teacher cộng.'
    assert got[0].mean() == 0 and got[1].mean() == 1, 'Mỗi đề phải nhận trọn logit của đúng một teacher.'
    torch.manual_seed(0)
    student, teacher, mask = torch.randn(2, 3, 5, requires_grad=True), torch.randn(2, 3, 5, requires_grad=True), torch.tensor([[1., 1, 0], [1, 0, 0]])
    loss = filled(m.distill_loss(student, teacher, mask), 'distill_loss')
    s, t = F.log_softmax(student, -1), F.log_softmax(teacher, -1)
    want = ((s.exp() * (s - t)).sum(-1) * mask).sum() / mask.sum()
    assert near(loss, want), f'distill_loss phải bằng {want.item():.4f}, đang là {loss.item():.4f}. Nhớ nhân mask và chia cho tổng của mask.'
    loss.backward()
    assert teacher.grad is None or not teacher.grad.any(), 'Gradient đang chảy vào teacher. Teacher đứng yên, hãy gọi detach().'


def step6(m):
    low, high = filled(m.interval(50, 100), 'interval')
    assert not math.isclose(high - low, .1, abs_tol=2e-3), 'Bạn mới đi một sai số chuẩn mỗi bên. Khoảng 95% cần 1,96 sai số chuẩn.'
    assert math.isclose(low, .402, abs_tol=1e-3) and math.isclose(high, .598, abs_tol=1e-3), f'50 trên 100 phải cho khoảng 0,402 tới 0,598, đang là {low:.3f} tới {high:.3f}.'
    assert m.interval(99, 100)[1] <= 1, 'Tỉ lệ không thể vượt quá 1. Hãy chặn hai đầu trong [0, 1].'
    got = tuple(filled(m.forgetting([True, True, False, False], [True, False, True, True]), 'forgetting'))
    assert got != (2, 1), 'Hai con số đang đổi chỗ. Số đầu là đề trước đúng nay sai.'
    assert got == (1, 2), f'Phải là (1, 2): một đề bị quên, hai đề học thêm được. Đang là {got}.'


CHECKS = {1: step1, 2: step2, 3: step3, 4: step4, 5: step5, 6: step6}


def problems_of(number, folder='student'):
    """'' nếu chặng đã qua, còn không thì một câu nói rõ chỗ vướng."""
    try:
        CHECKS[number](load(folder, number))
        return ''
    except AssertionError as error:
        return str(error) or 'Kết quả chưa đúng.'
    except Exception as error:
        if 'ellipsis' in str(error).lower() or isinstance(error, (NameError, UnboundLocalError)):
            return f'Còn chỗ `...` chưa điền, hoặc một biến chưa được tạo ({error}).'
        return f'{type(error).__name__}: {error}'


if __name__ == '__main__':
    wanted = [int(a) for a in sys.argv[1:] if a.isdigit()] or list(NAMES)
    folder, bad = 'solution' if '--solution' in sys.argv else 'student', 0
    for number in wanted:
        said = problems_of(number, folder)
        bad += bool(said)
        print(f'Chặng {number} ({folder}/{NAMES[number]}.py): ' + (f'chưa qua. {said}' if said else 'đã qua.'))
    raise SystemExit(bool(bad))
