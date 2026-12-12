"""Trace the needed characters to SVG at build time. No font is served.

Run 'python tools/lettering.py path/to/downloads' from the project root with
fontTools installed. Use <Family>.ttf and <Family>.OFL from google/fonts,
where ofl/<family in lower case> contains <Family>-Regular.ttf and OFL.txt.
"""
from pathlib import Path
import sys
import re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

sources = Path(sys.argv[1])
public = Path('public')
families = {'LongCang': 'pen', 'MaShanZheng': 'paint', 'ZhiMangXing': 'brush'}
# Keep only glyphs used by the Chinese world. Include numerals for dated
# notes, price boards, house numbers and ledgers.
chars = set('0123456789.:/-+%（）、，。￥元角毛四六两三斤半今明下上日期周月价钱本房东新东方学校麻辣豆腐脑油条纸杯高压危险严禁攀登电力设施十八梯支线甘蔗削馓苕谷玉坛豇萝卜种')
for source in Path('src').rglob('*.js'):
    chars.update(re.findall('[一-龥]', source.read_text()))
notices = []
for fontname, family in families.items():
    font = TTFont(sources / (fontname + '.ttf'))
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    em = font['head'].unitsPerEm
    notice = (sources / (fontname + '.OFL')).read_text().rstrip()
    notices.append(notice)
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-em="%s">' % em,
        '  <title>Shibati %s lettering</title>' % family,
        '  <desc>%s. SIL Open Font License 1.1. See ../LETTERING-LICENSE.txt.</desc>' % notice.splitlines()[0],
        '  <defs>'
    ]
    for c in sorted(chars):
        if ord(c) not in cmap:
            continue
        glyph = glyphs[cmap[ord(c)]]
        pen = SVGPathPen(glyphs, ntos=lambda n: str(round(n)))
        glyph.draw(pen)
        bp = BoundsPen(glyphs)
        glyph.draw(bp)
        if not bp.bounds:
            continue
        l, b, r, t = bp.bounds
        center = f'{round((l+r)/2)} {round((t+b)/2)} {round(r-l)} {round(t-b)}'
        lines.append(f'    <path id="u{ord(c):x}" data-box="{center}" d="{pen.getCommands()}"/>')
    lines.extend(['  </defs>', '</svg>'])
    # 嬢 only occurs in a typeset newspaper. The 樂 soda logo and 囍 washbasin are drawn as vectors.
    missing = ''.join(c for c in sorted(chars) if ord(c) not in cmap and '一' <= c <= '龥' and c not in '嬢樂囍')
    if missing and family == 'pen':
        raise ValueError(f'Missing handwritten characters {missing}')
    print(family, len(lines)-6, 'glyphs')
    (public/'ink'/f'{family}.svg').write_text('\n'.join(lines)+'\n')
public.joinpath('LETTERING-LICENSE.txt').write_text(
    'SVG outlines for the handwritten street lettering.\n\n' +
    '\n\n'.join('\n'.join(line.rstrip() for line in notice.splitlines()) for notice in notices) + '\n')
