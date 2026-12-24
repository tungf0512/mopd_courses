"""Write project/student from project/solution (the code between ">>>" and "<<<" becomes a blank),
then pack the project into latest/mopd-du-an.zip.

    python source_and_tests/project_tool.py

In the solution, the line after "# >>>" stays as the hint. A blank inside a function raises a clear
error when it runs, and the names it would have created are set to `...` so the file still loads.
"""

import re

from course_paths import REPO_ROOT
from project_v5 import PACKAGE, PROJECT, package

BLANK = re.compile(r'(?ms)^( *)# >>> (.*?)\n(.*?)^ *# <<<\n')


def starter(source):
    def blank(match):
        space, hint, body = match.groups()
        names = [] if re.search(r'(?m)^ *return ', body) else [m for m in re.findall(rf'(?m)^{space}(\w+) = ', body)][-1:]
        return f'{space}# VIẾT Ở ĐÂY. {hint}\n' + (f'{space}{names[0]} = ...\n' if names else f'{space}return ...\n')

    return BLANK.sub(blank, source)


def main():
    (PROJECT / 'student').mkdir(exist_ok=True)
    for file in sorted((PROJECT / 'solution').glob('step*.py')):
        (PROJECT / 'student' / file.name).write_text(starter(file.read_text(encoding='utf-8')), encoding='utf-8')
        print('student/' + file.name)
    (REPO_ROOT / 'latest' / PACKAGE).write_bytes(package())
    print('latest/' + PACKAGE)


if __name__ == '__main__':
    main()
