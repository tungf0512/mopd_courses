"""Content inventory checks. Length is a review trigger, never a correctness score."""

from html import unescape
import re

MIN_TEACHING_WORDS = 800
EXCLUDED_BLOCKS = {'code', 'quiz', 'reflist', 'fig', 'viz', 'kldemo', 'h3', 'meaning', 'summary', 'conceptlab'}


def plain_text(value):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]*>', ' ', unescape(str(value)))).strip()


def block_explanation(block):
    kind = block['t']
    if kind in EXCLUDED_BLOCKS:
        return ''
    if kind == 'mathdeep':
        return plain_text(' '.join(
            [block.get(key, '') for key in ['name', 'whole', 'intuition', 'origin']]
            + [row.get('d', '') for row in block.get('read', [])]))
    if kind in ['ul', 'ol']:
        return plain_text(' '.join(block.get('items', [])))
    if kind == 'cards2':
        return plain_text(' '.join(card.get('h', '') + ' ' + card.get('p', '')
                                   for card in block.get('cards', [])))
    if kind == 'gpulab':
        return plain_text(' '.join(str(block.get(key, ''))
                                   for key in ['title', 'goal', 'explain', 'expect', 'check']))
    return plain_text(block.get('x', ''))


def teaching_words(lesson):
    return len(' '.join(block_explanation(b) for b in lesson.get('blocks', [])).split())


def is_teaching_lesson(lesson):
    return any(block['t'] == 'quiz' for block in lesson.get('blocks', []))
