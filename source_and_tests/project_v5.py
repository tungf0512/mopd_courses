"""The course-long project: guide pages for the site and the package that learners download.

Pages are curriculum_data/project_v5/<n>.md: "# title | minutes | lesson it follows", then paragraphs,
"## headings", "- " lists, "| table | rows |" (the first row is the head) and ``` blocks.
"""

import io
import re
import zipfile

import voice_v5 as voice
from course_paths import REPO_ROOT

PAGES = REPO_ROOT / 'curriculum_data/project_v5'
PROJECT = REPO_ROOT / 'project'
PACKAGE = 'mopd-du-an.zip'


def page_html(source):
    output = []
    for i, part in enumerate(re.split(r'(?ms)^```\n(.*?)^```\n?', source)):
        if i % 2:
            output.append('<pre><code>' + voice.escape(part.rstrip('\n'), quote=False) + '</code></pre>')
            continue
        for block in filter(None, (b.strip() for b in re.split(r'\n\s*\n', part))):
            if block.startswith('## '):
                output.append(f'<h3 class="sec">{voice.inline(block[3:])}</h3>')
            elif block.startswith('- '):
                output.append('<ul class="li">' + ''.join(f'<li>{voice.inline(item)}</li>' for item in voice._items(block)) + '</ul>')
            elif block.startswith('|'):
                rows = [[voice.inline(c.strip()) for c in line.strip('| ').split('|')] for line in block.splitlines()]
                if len({len(row) for row in rows}) != 1:
                    raise ValueError('Project page: table rows of different lengths: ' + block[:80])
                cells = lambda row, tag: '<tr>' + ''.join(f'<{tag}>{c}</{tag}>' for c in row) + '</tr>'
                output.append(f'<div class="pj-t"><table><thead>{cells(rows[0], "th")}</thead><tbody>' + ''.join(cells(r, 'td') for r in rows[1:]) + '</tbody></table></div>')
            else:
                output.append(f"<p>{voice.inline(' '.join(block.split()))}</p>")
    return ''.join(output)


def project_pages(lessons):
    output = []
    for number in range(7):
        head, body = (PAGES / f'{number}.md').read_text(encoding='utf-8').split('\n', 1)
        title, minutes, after = (part.strip() for part in head.removeprefix('# ').split('|'))
        output.append({'title': voice.inline(title), 'min': int(minutes), 'after': lessons.ids[after] if number else '', 'html': page_html(body)})
    return output


def package_files():
    names = ['README.md', 'common.py', 'steps.py', 'check.py', 'run.py']
    return names + sorted(str(f.relative_to(PROJECT)) for pattern in ('student/*.py', 'solution/*.py', 'checkpoints/*.pt') for f in PROJECT.glob(pattern))


def package():
    """The zip as bytes; the same files always give the same bytes."""
    data = io.BytesIO()
    with zipfile.ZipFile(data, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name in package_files():
            info = zipfile.ZipInfo('project/' + name, (2026, 1, 1, 0, 0, 0))
            info.external_attr, info.compress_type = 0o644 << 16, zipfile.ZIP_DEFLATED
            archive.writestr(info, (PROJECT / name).read_bytes())
    return data.getvalue()
