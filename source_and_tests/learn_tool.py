"""Check the sets of situations and the faded derivations. Usage: python source_and_tests/learn_tool.py [fade names…]

Rules are in docs/LEARN_V5.md.
"""

import sys

from learn_v5 import CHOOSE, FADES, choose_set, fade
from study_v5 import Lessons
from ux_tool import check_why, place, shown


def check_choose(file, lessons):
    errors = []
    for group in [choose_set(file, lessons)]:
        items, name = group['items'], ''
        if not 6 <= len(items) <= 12:
            errors.append(f'{len(items)} câu, cần 6 đến 12')
        if len(group['needs']) < 2:
            errors.append(f'một bộ trộn ít nhất hai bài')
        if len({q['at'][0] for q in items}) < 3:
            errors.append(f'các câu chỉ dẫn về {len({q["at"][0] for q in items})} bài, cần ít nhất 3 để thật sự trộn')
        longest = sum(place(q) == 'longest' for q in items)
        if longest > max(1, len(items) // 3):
            errors.append(f'đáp án đúng dài nhất ở {longest}/{len(items)} câu')
        if not any('pair' in q for q in items):
            errors.append(f'cần ít nhất một cặp (dòng P:)')
        for number, q in enumerate(items, 1):
            sizes = [shown(o) for o in q['opts']]
            if max(sizes) > 24 and max(sizes) > 1.7 * min(sizes):
                errors.append(f'câu {number}: độ dài lựa chọn {sizes}, nên trong khoảng 1,7 lần')
            if 'pair' in q and not 40 <= shown(q['pair']) <= 320:
                errors.append(f'câu {number}: dòng P: dài {shown(q["pair"])} ký tự, cần 40 đến 320')
        errors += [e for e in check_why(items)]
    return errors


def check_fade(file, lessons):
    item, errors = fade(file, lessons), []
    for i, step in enumerate(item['steps'], 1):
        if not 10 <= shown(step['why']) <= 200:
            errors.append(f'bước {i}: lý do dài {shown(step["why"])} ký tự, cần 10 đến 200')
        for x, why in step['alts']:
            if x == step['x']:
                errors.append(f'bước {i}: bản sai trùng bản đúng')
            if not 25 <= shown(why) <= 230:
                errors.append(f'bước {i}: giải thích bản sai dài {shown(why)} ký tự, cần 25 đến 230')
        sizes = [shown(step['x'])] + [shown(x) for x, _ in step['alts']]
        if step['alts'] and max(sizes) > 1.8 * min(sizes) and max(sizes) > 20:
            errors.append(f'bước {i}: ba phiên bản dài {sizes}, bản đúng dễ bị nhận ra')
    if len(item['task']) < 40:
        errors.append('đề bài quá ngắn')
    return errors


def main():
    lessons, bad, names = Lessons(), 0, sys.argv[1:]
    for kind, folder, test in (('chọn', CHOOSE, check_choose), ('rút dần', FADES, check_fade)):
        for file in sorted(folder.glob('*.txt')):
            if names and file.stem not in names:
                continue
            try:
                errors = test(file, lessons)
            except ValueError as error:
                errors = [str(error)]
            bad += bool(errors)
            print(('LỖI ' if errors else 'ok  ') + f'{kind} {file.stem}', *('\n     ' + e for e in errors))
    return bool(bad)


if __name__ == '__main__':
    raise SystemExit(main())
