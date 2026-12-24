"""Chọn mã của từng chặng: bài làm của bạn nếu đã qua kiểm tra, còn không thì tạm dùng lời giải."""

import importlib
import sys

NAMES = {1: 'step1_losses', 2: 'step2_model', 3: 'step3_sft', 4: 'step4_grpo', 5: 'step5_distill', 6: 'step6_report'}
_chosen = {}


def load(folder, number):
    return importlib.import_module(f'{folder}.{NAMES[number]}')


def step(number):
    """Module của một chặng. Các file bài làm gọi hàm này để dùng lại chặng trước."""
    if number not in _chosen:
        mine = False
        if '--solution' not in sys.argv:
            import check                  # nạp muộn, vì check cũng dùng file này
            mine = not check.problems_of(number)
            if not mine:
                print(f'(Chặng {number} của bạn chưa qua kiểm tra, tạm dùng lời giải để đi tiếp.)')
        _chosen[number] = load('student' if mine else 'solution', number)
    return _chosen[number]
