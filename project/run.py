"""Chạy từng chặng của dự án.

    python run.py 2              chạy chặng 2 bằng bài làm của bạn
    python run.py 2 --solution   chạy bằng lời giải
    python run.py all --solution chạy cả sáu chặng

Mô hình của bạn được lưu ở runs/. Chặng nào bạn chưa chạy thì dùng bản có sẵn trong checkpoints/.
"""

import sys
from pathlib import Path

import torch

from common import GROUPS, answer_text, problems, right_answers, scores, show_scores, split, write_answers
from steps import step

HERE = Path(__file__).parent
RUNS, READY = HERE / 'runs', HERE / 'checkpoints'
SAMPLES = ['23+45=', '37+45=', '58+67=', '76-24=', '82-37=']


def study(op, carry=None):
    """Đề để học của một phép tính. Chia riêng từng nhóm, để không lẫn đề giữ kín."""
    kinds = (True, False) if carry is None else (carry,)
    return [item for kind in kinds for item in split(problems(op, carry=kind))[0]]


def save(model, name):
    RUNS.mkdir(exist_ok=True)
    torch.save({k: v.half() for k, v in model.state_dict().items()}, RUNS / f'{name}.pt')


def open_model(name):
    mine = RUNS / f'{name}.pt'
    if not mine.exists():
        print(f'(Dùng mô hình có sẵn: checkpoints/{name}.pt)')
    model = step(2).TinyGPT()
    model.load_state_dict({k: v.float() for k, v in torch.load(mine if mine.exists() else READY / f'{name}.pt', weights_only=True).items()})
    return model


def show_samples(model):
    print('Vài câu mô hình viết: ' + ',  '.join(q + (answer_text(row) or '?') for q, row in zip(SAMPLES, write_answers(model, SAMPLES))))


def run1():
    torch.manual_seed(0)
    logits, targets, mask = torch.randn(4, 6, 15), torch.randint(0, 15, (4, 6)), torch.ones(4, 6)
    mine, right = step(1).cross_entropy(logits, targets, mask), torch.nn.functional.cross_entropy(logits.flatten(0, 1), targets.flatten())
    print(f'Loss của bạn: {mine:.6f}\nLoss của PyTorch: {right:.6f}')
    print(f'KL của một mô hình với chính nó: {step(1).reverse_kl(logits, logits).abs().max():.6f}')


def run2():
    torch.manual_seed(0)
    model = step(2).pretrain(step(2).TinyGPT(), study('+') + study('-'), steps=500)
    save(model, 'step2')
    show_samples(model)
    show_scores({'sau chặng 2': scores(model)})


def run3():
    model = open_model('step2')
    before = scores(model)
    step(3).sft(model, study('+', carry=False), steps=200)
    save(model, 'step3')
    show_samples(model)
    show_scores({'sau chặng 2': before, 'sau SFT': scores(model)})


def run4():
    model = open_model('step3')
    before = scores(model)
    step(4).grpo(model, study('+'), steps=500)
    save(model, 'step4')
    show_samples(model)
    show_scores({'sau SFT': before, 'sau GRPO': scores(model)})


def run5():
    student, plus, minus = open_model('step2'), open_model('step4'), open_model('teacher_minus')
    before = scores(student)
    step(5).distill(student, plus, minus, study('+') + study('-'), steps=1000)
    save(student, 'step5')
    show_samples(student)
    show_scores({'student lúc đầu': before, 'teacher cộng': scores(plus), 'teacher trừ': scores(minus), 'student': scores(student)})


def run6():
    names = {'sau chặng 2': 'step2', 'sau SFT': 'step3', 'teacher cộng': 'step4', 'teacher trừ': 'teacher_minus', 'student': 'step5'}
    results = {}
    for name, file in names.items():
        model = open_model(file)
        results[name] = {group: right_answers(model, items) for group, items in GROUPS.items()}
    RUNS.mkdir(exist_ok=True)
    text = step(6).report(results)
    (RUNS / 'report.md').write_text(text, encoding='utf-8')
    print(text + '\nĐã lưu ở runs/report.md')


def make_teacher_minus():
    """Teacher trừ được làm sẵn cho bạn: mô hình ở chặng 2 học thêm toàn bộ phép trừ."""
    model = open_model('step2')
    step(3).sft(model, study('-'), steps=800)
    save(model, 'teacher_minus')


if __name__ == '__main__':
    torch.set_num_threads(min(4, torch.get_num_threads()))
    wanted = [a for a in sys.argv[1:] if not a.startswith('--')]
    if wanted == ['teacher']:
        make_teacher_minus()
    elif wanted == ['all'] or wanted and all(a in '123456' and len(a) == 1 for a in wanted):
        for number in '123456' if wanted == ['all'] else wanted:
            print(f'\n=== Chặng {number} ===')
            globals()['run' + number]()
    else:
        raise SystemExit(__doc__)
