"""TK1: text/byte/normalization fixtures, not a UAX29 grapheme segmenter."""
import codecs
import unicodedata


def describe(text):
    if not isinstance(text, str):
        raise ValueError('A Unicode string is required.')
    boundaries = [0]
    for char in text:
        boundaries.append(boundaries[-1]+len(char.encode('utf-8')))
    return {'codepoints': [f'U+{ord(c):04X}' for c in text],
            'codepoint_count': len(text), 'utf8_bytes': len(text.encode('utf-8')),
            'utf16_code_units': len(text.encode('utf-16-le'))//2,
            'utf8_boundaries': boundaries}


def main():
    composed = '\u1eaf'
    decomposed = 'a\u0306\u0301'
    print('runtime Unicode data:', unicodedata.unidata_version)
    for text in (composed, decomposed, '\U0001f600'):
        print(repr(text), describe(text))
    print('NFC forms:', unicodedata.normalize('NFC', composed), unicodedata.normalize('NFC', decomposed))
    print('NFC/NFKC circled digit:', unicodedata.normalize('NFC', '①'), unicodedata.normalize('NFKC', '①'))
    raw = composed.encode('utf-8')
    print('separate byte decoding with replacement:', ''.join(bytes([b]).decode('utf-8', errors='replace') for b in raw))
    decoder = codecs.getincrementaldecoder('utf-8')()
    pieces = [decoder.decode(bytes([b]), final=False) for b in raw]
    pieces.append(decoder.decode(b'', final=True))
    print('incremental decoding:', pieces, ''.join(pieces))
    # These long-stable characters illustrate units; no claim about all Unicode-version behavior.


if __name__ == '__main__':
    main()
