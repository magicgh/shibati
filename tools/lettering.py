"""Trace the needed characters to SVG at build time. No font is served.

Run 'python tools/lettering.py path/to/downloads' from the project root with
fontTools installed. The folder holds <Family>.ttf and <Family>.OFL for each
family below. LongCang, MaShanZheng and ZhiMangXing come from google/fonts
(ofl/<family in lower case>). Yozai, Xiaolai, WenKai and MarkerGothic are the
Regular TTF releases of github.com/lxgw/yozai-font (v0.868), lxgw/kose-font
(v3.126), lxgw/LxgwWenKai (v1.530) and lxgw/LxgwMarkerGothic (v1.015), each
with the OFL.txt of its repository. All seven are SIL Open Font License 1.1.
Reserved font names are not used for the sheets.
"""
from pathlib import Path
import sys
import re
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen

sources = Path(sys.argv[1])
public = Path('public')
# One sheet per writing instrument. The street picks a writer, and with it a
# sheet, for each board or note. See src/handwriting.js.
families = {
    'LongCang': 'pen', 'MaShanZheng': 'paint', 'ZhiMangXing': 'brush',
    'Yozai': 'biro', 'Xiaolai': 'felt', 'WenKai': 'kai', 'MarkerGothic': 'marker',
}
# Keep only glyphs used by the Chinese world. Include numerals for dated
# notes, price boards, house numbers and ledgers. Interface copy, the editor
# vocabulary and map labels are set in the browser's own fonts.
chars = set('0123456789.:/-+%（）、，。￥元角毛四六两三斤半今明下上日期周月价钱本房东新方学校麻辣豆腐脑油条纸杯高压危险严禁攀登电力设施十八梯支线甘蔗削馓苕谷玉坛豇萝卜种')
interface = ('session/', 'live/', 'ui.js', 'map.js', 'cartography.js', 'calendar.js', 'controls.js')
for source in Path('src').rglob('*.js'):
    if source.relative_to('src').as_posix().startswith(interface):
        continue
    chars.update(re.findall('[一-龥]', source.read_text()))


class Relative(BasePen):
    """Integer grid units, relative commands and no redundant separators.
    Points are rounded before differencing, so errors do not accumulate."""
    def __init__(self, glyphs, scale):
        super().__init__(glyphs)
        self.out = []
        self.scale = scale
        self.start = self.at = (0, 0)

    def snap(self, p):
        return (round(p[0] * self.scale), round(p[1] * self.scale))

    def command(self, op, points):
        values = []
        for p in points:
            x, y = self.snap(p)
            values += [x - self.at[0], y - self.at[1]]
        text = op
        for i, v in enumerate(values):
            text += ('' if i == 0 or v < 0 else ' ') + str(v)
        self.out.append(text)
        self.at = self.snap(points[-1])

    def _moveTo(self, p):
        self.command('m', [p])
        self.start = self.at

    def _lineTo(self, p):
        self.command('l', [p])

    def _qCurveToOne(self, c, p):
        self.command('q', [c, p])

    def _curveToOne(self, a, b, p):
        raise ValueError('Cubic outlines are not expected in these TrueType sources')

    def _closePath(self):
        self.out.append('z')
        self.at = self.start

    _endPath = _closePath


# Sheets are written on a 400 unit em. A step is a quarter of a percent of the
# character, finer than the wobble that is added when it is drawn.
grid = 400
notices = []
for fontname, family in families.items():
    font = TTFont(sources / (fontname + '.ttf'))
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    em = font['head'].unitsPerEm
    notice = (sources / (fontname + '.OFL')).read_text().rstrip()
    notices.append(notice)
    holder = notice.splitlines()[0].split('. [')[0].rstrip('.')
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-em="%s">' % grid,
        '  <title>Shibati %s lettering</title>' % family,
        '  <desc>%s. SIL Open Font License 1.1. See ../LETTERING-LICENSE.txt.</desc>' % holder,
        '  <defs>'
    ]
    for c in sorted(chars):
        if ord(c) not in cmap:
            continue
        glyph = glyphs[cmap[ord(c)]]
        pen = Relative(glyphs, grid / em)
        glyph.draw(pen)
        bp = BoundsPen(glyphs)
        glyph.draw(bp)
        if not bp.bounds:
            continue
        l, b, r, t = (v * grid / em for v in bp.bounds)
        center = f'{round((l+r)/2)} {round((t+b)/2)} {round(r-l)} {round(t-b)}'
        lines.append(f'    <path id="u{ord(c):x}" data-box="{center}" d="{"".join(pen.out)}"/>')
    lines.extend(['  </defs>', '</svg>'])
    # 嬢 only occurs in a typeset newspaper. The 樂 soda logo and 囍 washbasin are drawn as vectors.
    missing = ''.join(c for c in sorted(chars) if ord(c) not in cmap and '一' <= c <= '龥' and c not in '嬢樂囍')
    if missing and family == 'pen':
        raise ValueError(f'Missing handwritten characters {missing}')
    print(family, len(lines)-6, 'glyphs', 'missing', missing)
    (public/'ink'/f'{family}.svg').write_text('\n'.join(lines)+'\n')
public.joinpath('LETTERING-LICENSE.txt').write_text(
    'SVG outlines for the handwritten street lettering.\n\n' +
    '\n\n'.join('\n'.join(line.rstrip() for line in notice.splitlines()) for notice in notices) + '\n')
