"""Check one pack of new lessons before it joins the course.

    python source_and_tests/new_lesson_tool.py <pack>

A pack is `curriculum_data/enrichment_v5/<pack>.md` and `<pack>.json`, its laboratories in `labs/enrichment_v5/`,
`animations_<pack>.txt` beside it and `curriculum_data/journey_v5/playgrounds/<pack>.txt`.
"""
import json
import re
import subprocess
import sys

from course_paths import REPO_ROOT
from enrichment_v5 import DATA_DIR, LAB_DIR, scene_names
from journey_v5 import names
from practical_curriculum_v5 import read_sections

KEYS = {'num', 'group', 'after', 'short', 'title', 'lede', 'learn', 'pre', 'next', 'lab', 'summary', 'studio', 'refs', 'quiz', 'conceptlab'}
MODELS = set(json.loads((REPO_ROOT / 'curriculum_data/interactive_labs_v5/models.json').read_text(encoding='utf-8')))
VOICE = REPO_ROOT / 'curriculum_data/voice_v5'
PLANNED = set('sa-red-teaming sa-refusal sa-misbehavior sa-unlearning sa-finetune-safety in-probes in-sae in-interventions in-model-diffing mg-task-vectors mg-interference mg-merge-or-distill qz-quantization qz-calibration-qat qz-pruning rs-cot rs-faithfulness rs-search rs-distill-reasoning tc-schema tc-training-eval vl-vit-clip vl-connector op-beyond-adam ov-map ov-rollouts ov-vocabulary ov-divergence ov-teacher-fit ov-teacher-pool ov-self-distill ov-agents ov-rewards ov-failures ov-recipes'.split())


def words(blocks):
    text = ' '.join([b.get('x', '') for b in blocks] + [x for b in blocks for x in b.get('items', [])])
    return len(re.sub(r'<[^>]+>', ' ', text).split())


def check(pack):
    bad = []
    meta = json.loads((DATA_DIR / f'{pack}.json').read_text(encoding='utf-8'))
    prose = read_sections(f'{pack}.md', directory=DATA_DIR)
    if list(meta) != list(prose):
        bad.append(f'{pack}.json và {pack}.md phải có cùng các mã bài, cùng thứ tự: {list(meta)} / {list(prose)}')
    known = {p.stem for p in VOICE.glob('*.md')}
    for other in DATA_DIR.glob('r[0-9]_*.json'):  # lessons of the packs written beside this one
        try:
            known |= set(json.loads(other.read_text(encoding='utf-8')))
        except ValueError:
            pass
    known |= PLANNED
    scenes, plays = scene_names(), names('playgrounds_v5', 'PLAY')
    anim = {}
    path = DATA_DIR / f'animations_{pack}.txt'
    for line in path.read_text(encoding='utf-8').splitlines() if path.exists() else []:
        if line.strip() and not line.startswith('#'):
            parts = [p.strip() for p in line.split(' | ')]
            if len(parts) != 3 or not parts[2]:
                bad.append(f'animations_{pack}.txt: cần "bài | cảnh[,cảnh] | câu dẫn": {line[:60]}')
            else:
                anim[parts[0]] = parts[1].split(',')
    play = {}
    path = REPO_ROOT / f'curriculum_data/journey_v5/playgrounds/{pack}.txt'
    for line in path.read_text(encoding='utf-8').splitlines() if path.exists() else []:
        if line.strip() and not line.startswith('#'):
            parts = [p.strip() for p in line.split(' | ')]
            if len(parts) != 4 or not all(parts):
                bad.append(f'playgrounds/{pack}.txt: cần "bài | sân chơi | mục | câu dẫn": {line[:60]}')
            else:
                play.setdefault(parts[0], []).append(parts[1:])
    for key, item in meta.items():
        say = lambda text: bad.append(f'{key}: {text}')
        if set(item) != KEYS:
            say(f'thiếu {sorted(KEYS - set(item))}, thừa {sorted(set(item) - KEYS)}')
            continue
        if item['after'] not in known | set(meta):
            say('after không phải mã bài có thật: ' + item['after'])
        if len(item['short']) > 40:
            say('short dài quá 40 ký tự')
        if len(item['learn']) != 3 or len(item['studio']) != 3 or not 3 <= len(item['summary']) <= 5:
            say('cần 3 dòng learn, 3 dòng studio, 3 đến 5 dòng summary')
        if len(item['quiz']) != 6:
            say(f"cần đúng 6 câu quiz, đang có {len(item['quiz'])}")
        for n, q in enumerate(item['quiz'], 1):
            if len(q) != 4 or len(q[1]) != 4 or len(set(q[1])) != 4 or q[2] not in range(4) or not q[3]:
                say(f'quiz {n}: cần [câu hỏi, 4 lựa chọn khác nhau, vị trí đáp án 0–3, lời giải]')
        if sorted(q[2] for q in item['quiz'] if len(q) == 4).count(max((q[2] for q in item['quiz'] if len(q) == 4), default=0)) > 3:
            say('đáp án đúng dồn về một vị trí')
        if not item['refs'] or any(not url.startswith('https://') for _, url in item['refs']):
            say('refs cần ít nhất một nguồn https://')
        if item['conceptlab'].get('model') not in MODELS or not item['conceptlab'].get('lens'):
            say('conceptlab cần model có trong models.json và một câu lens')
        blocks = prose.get(key, [])
        heads = [b for b in blocks if b['t'] == 'h3']
        if not 5 <= len(heads) <= 9:
            say(f'cần 5 đến 9 mục (## …), đang có {len(heads)}')
        if not 900 <= words(blocks) <= 1900:
            say(f'phần giảng {words(blocks)} từ, cần 900 đến 1900')
        if blocks and blocks[0]['t'] != 'h3':
            say('bài phải bắt đầu bằng một mục ## …')
        lab = LAB_DIR / item['lab']
        if not lab.exists():
            say('thiếu lab ' + item['lab'])
        else:
            run = subprocess.run([sys.executable, '-I', str(lab)], capture_output=True, text=True, timeout=60)
            if run.returncode or not run.stdout.strip():
                say('lab lỗi hoặc không in gì: ' + run.stderr.strip()[-300:])
            if re.search(r'^\s*(import|from)\s+(numpy|torch|scipy|pandas|matplotlib)', lab.read_text(encoding='utf-8'), re.M):
                say('lab chỉ dùng thư viện chuẩn của Python')
        if key not in anim:
            say(f'thiếu dòng trong animations_{pack}.txt')
        else:
            for scene in anim[key]:
                if scene.strip() not in scenes:
                    say('hoạt cảnh chưa có: ' + scene)
        if key not in play:
            say(f'thiếu dòng trong playgrounds/{pack}.txt')
        else:
            for name, at, _ in play[key]:
                if name not in plays:
                    say('sân chơi chưa có: ' + name)
                if not re.fullmatch(re.escape(item['num']) + r'\.[1-9]', at) or int(at.rsplit('.', 1)[1]) > len(heads):
                    say(f'sân chơi đặt ở mục không có: {at} (bài có {len(heads)} mục, đánh số {item["num"]}.1 trở đi)')
    return bad, meta


def main():
    total = 0
    for pack in sys.argv[1:]:
        bad, meta = check(pack)
        total += len(bad)
        print(('LỖI ' if bad else 'ok  ') + pack, f'({len(meta)} bài)', *('\n     ' + b for b in bad))
    return bool(total)


if __name__ == '__main__':
    raise SystemExit(main())
