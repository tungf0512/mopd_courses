"""Runs a learner's answer and its checks. The page sends this file to Pyodide; the tests run it with plain Python.

run_answer(code, checks) returns {'out', 'error', 'checks'}:
  error   None or {'line', 'say'}, about the learner's own code
  checks  [{'name', 'ok', 'say'}]; ok is None for checks after the first failed one
"""

import contextlib
import io
import re
import traceback

ANSWER = '<bài làm>'
LIMIT = 12000


def so(value, digits=4):
    """A number the way the lessons write it: decimal comma, no trailing zeros."""
    value = float(value)
    if value != value or value in (float('inf'), float('-inf')):
        return {'nan': 'nan', 'inf': 'vô hạn', '-inf': 'âm vô hạn'}[str(value)]
    text = f'{value:.{digits}f}'
    if float(text.replace(',', '.')) == 0 and value:
        return f'{value:.2e}'.replace('.', ',')
    text = text.rstrip('0').rstrip('.') if '.' in text else text
    return ('0' if text == '-0' else text).replace('.', ',')


def gan(a, b, sai=1e-6):
    """True when two numbers, or two lists of numbers of the same shape, are close."""
    if hasattr(a, 'tolist'):
        a = a.tolist()
    if hasattr(b, 'tolist'):
        b = b.tolist()
    if isinstance(b, (list, tuple)):
        return isinstance(a, (list, tuple)) and len(a) == len(b) and all(gan(x, y, sai) for x, y in zip(a, b))
    return not isinstance(a, (list, tuple)) and abs(float(a) - float(b)) <= sai


def _line(error):
    if isinstance(error, SyntaxError) and error.filename == ANSWER:
        return error.lineno
    return next((f.lineno for f in reversed(traceback.extract_tb(error.__traceback__)) if f.filename == ANSWER), None)


def _explain(error):
    text = str(error)
    if isinstance(error, IndentationError):
        return 'Thụt đầu dòng chưa khớp. Các dòng trong cùng một khối phải thụt bằng nhau.'
    if isinstance(error, SyntaxError):
        return f'Python chưa đọc được dòng này ({error.msg}). Kiểm tra dấu ngoặc, dấu hai chấm và dấu nháy.'
    if isinstance(error, NameError):
        name = re.search(r"'(\w+)'", text)
        return f'Chưa có tên nào là {name[1]}. Bạn gõ nhầm, hay quên tạo nó ở trên?' if name else text
    if 'ellipsis' in text:
        return 'Vẫn còn chỗ `...` chưa điền.'
    if 'NoneType' in text:
        return 'Có một giá trị là None. Thường là do một hàm quên `return`.'
    if isinstance(error, OverflowError):
        return 'Một số lớn tới mức máy không ghi nổi, thường là do lấy exp của một số lớn.'
    if isinstance(error, ZeroDivisionError):
        return 'Bạn vừa chia cho 0.'
    if isinstance(error, ModuleNotFoundError):
        return f'Trang này chỉ có thư viện chuẩn của Python và numpy, không có {error.name}.'
    if isinstance(error, RecursionError):
        return 'Hàm tự gọi mình mãi không dừng.'
    if isinstance(error, IndexError):
        return f'Chỉ số vượt ra ngoài danh sách ({text}).'
    if isinstance(error, KeyError):
        return f'Không có khóa {text} trong từ điển.'
    if isinstance(error, (ValueError, TypeError)) and re.search(r'shape|broadcast|dimension|matmul', text):
        return f'Kích thước các mảng không khớp nhau: {text}'
    return f'{type(error).__name__}: {text}'


def _check(function):
    name = (function.__doc__ or function.__name__).strip()
    try:
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            function()
        return {'name': name, 'ok': True, 'say': ''}
    except AssertionError as error:
        return {'name': name, 'ok': False, 'say': str(error) or 'Kết quả chưa đúng.'}
    except Exception as error:
        line = _line(error)
        return {'name': name, 'ok': False, 'say': (f'Lỗi ở dòng {line}. ' if line else '') + _explain(error)}


def run_answer(code, checks=''):
    space, out, error = {'__name__': '__main__'}, io.StringIO(), None
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            exec(compile(code, ANSWER, 'exec'), space)
    except SystemExit:
        pass
    except BaseException as problem:
        error = {'line': _line(problem), 'say': _explain(problem)}
    text = out.getvalue()
    if len(text) > LIMIT:
        text = text[:LIMIT] + '\n… (đã cắt bớt, đoạn in ra quá dài)'
    results = []
    if checks and not error:
        space.update(so=so, gan=gan)
        exec(compile(checks, '<kiểm tra>', 'exec'), space)
        for name in re.findall(r'(?m)^def (check_\w+)', checks):
            failed = results and not results[-1]['ok']
            results.append({'name': (space[name].__doc__ or name).strip(), 'ok': None, 'say': ''} if failed else _check(space[name]))
    return {'out': text, 'error': error, 'checks': results}
