"""Learning paths: required lessons per goal, read from curriculum_data/ux_v5/paths.txt."""

from course_paths import REPO_ROOT

SOURCE = REPO_ROOT / 'curriculum_data/ux_v5/paths.txt'


def read_paths():
    """Return (goals, needs) written with lesson codes."""
    goals, needs = [], {}
    for number, line in enumerate(SOURCE.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        if line.startswith('@'):
            parts = [part.strip() for part in line[1:].split('|')]
            if len(parts) != 4:
                raise ValueError(f'{SOURCE.name}:{number}: need "@ id | name | sentence | lessons"')
            goals.append(dict(zip(('id', 'name', 'about', 'targets'), parts[:3] + [parts[3].split()])))
        else:
            code, _, before = line.partition(':')
            code = code.strip()
            if code in needs or not before.strip():
                raise ValueError(f'{SOURCE.name}:{number}: {code} is empty or written twice')
            needs[code] = before.split()
    return goals, needs


def path_of(goal, needs, order):
    """The targets and everything they need, in menu order."""
    found, queue = set(), list(goal['targets'])
    while queue:
        code = queue.pop()
        if code not in found:
            if code not in order:
                raise ValueError(f'Path {goal["id"]}: unknown lesson {code}')
            found.add(code)
            queue += needs.get(code, [])
    for code in found:
        late = [n for n in needs.get(code, []) if order[n] >= order[code]]
        if late:
            raise ValueError(f'{code} needs {late}, which come later in the menu')
    return sorted(found, key=order.get)
