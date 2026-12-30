#!/usr/bin/env python3
"""
Port the drawn art of the home mock (docs/design/mocks/Tamasha theme directions -
Home - alive.html) to react-native-svg, so the app draws exactly what the mock draws.

    python3 -I packages/ui/scripts/port-mock-art.py

Writes packages/ui/src/scene/art/mock.generated.tsx. Do not edit that file by hand:
change the mock (or this script) and run it again. Colours become tokens or art
palette names; a colour that is neither stops the script, so add it to
packages/ui/src/art/palette.ts first. Text bound in the mock ({{tN}}) becomes a
`words` prop, so drawn text follows the language switch.
"""
import base64, gzip, json, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
MOCK = os.path.join(ROOT, 'docs/design/mocks/Tamasha theme directions - Home - alive.html')
OUT = os.path.join(ROOT, 'packages/ui/src/scene/art/mock.generated.tsx')

# ---------------------------------------------------------------- the mock's DOM
def template():
    lines = open(MOCK, encoding='utf-8').read().split('\n')
    for line in lines:
        if line.startswith('"<!DOCTYPE html>'):
            return json.loads(line)
    sys.exit('template not found in the mock')

VOID = {'br', 'img', 'meta', 'input', 'path', 'rect', 'circle', 'ellipse', 'line', 'polygon',
        'polyline', 'stop', 'use', 'fecolormatrix', 'feturbulence'}

class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.children, self.parent = tag, dict(attrs), [], parent
    def els(self):
        return [c for c in self.children if isinstance(c, Node)]

class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('root', [], None); self.cur = self.root
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur); self.cur.children.append(n)
        if tag not in VOID: self.cur = n
    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.cur))
    def handle_endtag(self, tag):
        if tag in VOID: return
        n = self.cur
        while n is not None and n.tag != tag: n = n.parent
        if n is not None and n.parent is not None: self.cur = n.parent
    def handle_data(self, d):
        if d.strip(): self.cur.children.append(d.strip())

def walk(n):
    yield n
    for c in n.els(): yield from walk(c)

# ---------------------------------------------------------------- colours
TOKENS = {
    '#0D0B14': 'c.ink', '#F3E7C9': 'c.paper', '#FFF': 'c.paperBright', '#FFFFFF': 'c.paperBright',
    '#FFB21E': 'c.marigold', '#E8960F': 'c.marigoldDeep', '#C92C41': 'c.sindoor', '#17A398': 'c.teal',
    '#E8558C': 'c.pink', '#FF9A3C': 'c.cat', '#9A5A36': 'c.wood', '#C9603F': 'c.terracotta',
    '#4A5CAB': 'c.tin', '#8E99D6': 'c.tinLight', '#8ED6D0': 'c.glass', '#161D45': 'c.night',
    '#2C2145': 'c.wall', '#27306A': 'c.skyFar', '#0F1231': 'c.skyNear', '#35284F': 'c.brick',
    '#B9BCE0': 'c.textMuted',
}
def load_palette():
    src = open(os.path.join(ROOT, 'packages/ui/src/art/palette.ts'), encoding='utf-8').read()
    return {v.upper(): 'art.' + k for k, v in re.findall(r"(\w+): '(#[0-9a-fA-F]{3,6})'", src)}
PALETTE = load_palette()
missing = set()
def colour(v):
    if v in ('none', 'transparent', 'currentColor'): return json.dumps(v)
    key = v.upper()
    if key in TOKENS: return TOKENS[key]
    if key in PALETTE: return PALETTE[key]
    missing.add(key); return json.dumps(v)

# ---------------------------------------------------------------- words
WORDS = ['logo', 'logoChip', 'todayBadge', 'rasHead1', 'rasHead2', 'rasName', 'rasTagline', 'play',
         'murHead1', 'murHead2', 'murName', 'mafHead', 'mafName', 'noPosters', 'byOrder', 'admission',
         'sscBatch', 'boltuSir', 'experience', 'noGuarantee', 'toLet', 'noBachelors', 'rent', 'bappi',
         'noBall', 'gullyCricket', 'rony', 'out', 'windowOut', 'nineties', 'storeName', 'storeProp',
         'newGameSoon', 'baki1', 'baki2']
used_words = set()

# ---------------------------------------------------------------- emit
TAGS = {'svg': 'Svg', 'g': 'G', 'path': 'Path', 'rect': 'Rect', 'circle': 'Circle', 'ellipse': 'Ellipse',
        'line': 'Line', 'polygon': 'Polygon', 'polyline': 'Polyline', 'text': 'SvgText', 'tspan': 'TSpan'}
used_tags = set()
FONTS = {"'Anek Bangla'": 'fonts.display', "'Hind Siliguri'": 'fonts.body'}

def camel(k):
    return re.sub(r'-([a-z])', lambda m: m.group(1).upper(), k)

def props(n):
    out = []
    for k, v in n.attrs.items():
        if k in ('class', 'aria-hidden', 'sc-camel-view-box'): continue
        if k == 'style':
            for part in filter(None, v.split(';')):
                sk, sv = [x.strip() for x in part.split(':', 1)]
                if sk == 'font-family': out.append(f'fontFamily={{{FONTS[sv.split(",")[0]]}}}')
                elif sk == 'font-size':
                    bound = {'{{adm}}': '{words.en ? 15 : 18}', '{{exp}}': '{8}'}
                    if sv in bound:
                        used_words.add('en'); out.append(f'fontSize={bound[sv]}')
                    else:
                        out.append(f'fontSize={{{float(sv[:-2]):g}}}')
                elif sk in ('font-weight', 'animation-delay', 'display'): pass
                else: sys.exit(f'unhandled style {sk} on <{n.tag}>')
            continue
        name = camel(k)
        if k in ('fill', 'stroke'): out.append(f'{name}={{{colour(v)}}}')
        elif re.fullmatch(r'-?[0-9]*\.?[0-9]+', v): out.append(f'{name}={{{float(v):g}}}')
        else: out.append(f'{name}={json.dumps(v)}')
    return ' '.join(out)

def emit(n, ind, skip):
    if n in skip: return ''
    if n.tag == 'bricks':
        used_tags.add('Rect')
        return ('  ' * ind + '{' + n.attrs['name'] + '.map(([x, y, fill], i) => (\n' + '  ' * ind +
                '  <Rect key={i} x={x} y={y} width={43} height={15} rx={2} fill={fill} />\n' + '  ' * ind + '))}')
    if n.tag not in TAGS: sys.exit(f'unhandled tag <{n.tag}>')
    tag = TAGS[n.tag]; used_tags.add(tag)
    pad = '  ' * ind
    p = props(n)
    open_ = f'{pad}<{tag}{" " + p if p else ""}'
    kids = []
    for c in n.children:
        if isinstance(c, str):
            m = re.fullmatch(r'\{\{t(\d+)\}\}', c)
            if m:
                w = WORDS[int(m.group(1))]; used_words.add(w); kids.append(f'{pad}  {{words.{w}}}')
            else:
                kids.append(f'{pad}  {{{json.dumps(c, ensure_ascii=False)}}}')
        else:
            s = emit(c, ind + 1, skip)
            if s: kids.append(s)
    if not kids: return open_ + ' />'
    return open_ + '>\n' + '\n'.join(kids) + f'\n{pad}</{tag}>'

def box(svg):
    vb = svg.attrs['sc-camel-view-box'].split()
    return float(vb[2]), float(vb[3])

pieces = []
def piece(name, doc, nodes, vb, skip=(), words=False):
    w, h = vb
    body = "\n".join(filter(None, (emit(n, 3, set(skip)) for n in nodes)))
    sig = '{ width, words }: ArtProps & { words: ArtWords }' if words else '{ width }: ArtProps'
    pieces.append(f'''/** {doc} */
export const {name} = memo(function {name}({sig}) {{
  return (
    <Svg width={{width}} height={{(width * {h:g}) / {w:g}}} viewBox="0 0 {w:g} {h:g}">
{body}
    </Svg>
  );
}});
export const {name}Box = {{ width: {w:g}, height: {h:g} }} as const;
''')

BRICK = ('43', '15', '2')
def bricks(name, doc, svg):
    """Bricks are 43x15 with radius 2 in four close purples: emit them as data."""
    rows, rest = [], []
    for n in svg.els():
        a = n.attrs
        if n.tag == 'rect' and (a.get('width'), a.get('height'), a.get('rx')) == BRICK:
            if not rows: rest.append(Node('bricks', [('name', name)], svg))
            rows.append(f"[{a['x']},{a['y']},{colour(a['fill'])}]")
        else: rest.append(n)
    pieces.append(f'''/** {doc}: [x, y, fill] of each 43x15 brick. */
export const {name}: readonly (readonly [number, number, string])[] = [
  {', '.join(rows)},
];
''')
    return rest

# ---------------------------------------------------------------- the pieces
def main():
    p = Parser(); p.feed(template()); root = p.root
    svgs = [n for n in walk(root) if n.tag == 'svg']
    by_class = lambda node, cls: [n for n in walk(node) if n.attrs.get('class') == cls]

    sky = svgs[0]; ks = sky.els()
    wheel = by_class(sky, 'wheel')[0]
    crow = next(n for n in ks if n.attrs.get('transform') == 'translate(212 140)')
    kite = next(n for n in ks if n.attrs.get('transform', '').startswith('translate(254 42)'))
    bulbs = by_class(sky, 'bulb')
    piece('SkyArt', 'Home sky: stars, moon, far and near rooftops, wires, clothesline. Wheel, bulbs, crow and kite are separate layers.',
          ks, box(sky), skip=[wheel, crow, kite, *bulbs])
    cabs = by_class(wheel, 'cab')
    piece('WheelArt', 'The ferris wheel frame (turns about 322,190 of the sky box). Cabins are separate.',
          wheel.els(), box(sky), skip=[c.parent for c in cabs])
    cab_rows = []
    for cb in cabs:
        tx, ty = re.match(r'translate\(([-\d.]+) ([-\d.]+)\)', cb.parent.attrs['transform']).groups()
        cab_rows.append(f"[{tx},{ty},{colour(cb.els()[0].attrs['fill'])}]")
    pieces.append(f'''/** Wheel cabins: [x, y, fill]; each hangs from (x, y) and stays upright as the wheel turns. */
export const WHEEL_CABS: readonly (readonly [number, number, string])[] = [{', '.join(cab_rows)}];
export const WHEEL_HUB = {{ x: 322, y: 190 }} as const;
''')
    cab = cabs[0]
    pieces.append('''/** One wheel cabin in a 24x24 box; it hangs from (12, 13). */
export const CabArt = memo(function CabArt({ width, fill }: ArtProps & { fill: string }) {
  return (
    <Svg width={width} height={width} viewBox="-12 -13 24 24">
      <Path d="M-9 0H9L6 10H-6Z" fill={fill} />
      <Path d="M-11 0Q0 -13 11 0Z" fill={c.paper} />
    </Svg>
  );
});
''')
    bulb_rows = []
    for b in bulbs:
        delay = re.search(r'animation-delay:(-?[\d.]+)s', b.attrs.get('style', '')).group(1)
        bulb_rows.append(f"[{b.attrs['cx']},{b.attrs['cy']},{colour(b.attrs['fill'])},{float(delay) * -1000:g}]")
    pieces.append(f'''/** Wire bulbs on the sky: [cx, cy, fill, phase ms]. Radius 4; each blinks on a 2.3s loop. */
export const SKY_BULBS: readonly (readonly [number, number, string, number])[] = [{', '.join(bulb_rows)}];
''')
    piece('CrowArt', 'The crow on the wire (sky box, at 212,140).', [crow], box(sky))
    piece('KiteArt', 'The kite (sky box, at 254,42).', [kite], box(sky))

    wall_top = svgs[1]
    rest = bricks('WALL_TOP_BRICKS', 'Wall under the sky (390x544, top 300 of the home)', wall_top)
    piece('WallTopArt', 'Wall under the sky: bricks, ledge and alpona chalk.', rest, box(wall_top))

    cat = svgs[2]
    tail = by_class(cat, 'tail')[0]
    piece('CatArt', 'The sleeping street cat on the ledge (tail is CatTailArt).', cat.els(), box(cat), skip=[tail])
    piece('CatTailArt', 'The cat tail: flicks about 76,42 of the cat box.', [tail], box(cat))

    wall = svgs[8]
    rest = bricks('WALL_BRICKS', 'The lower wall (390x1040, top 844 of the home)', wall)
    piece('WallArt', 'The lower wall: bricks and texture.', rest, box(wall))

    piece('NoticesArt', 'Wall notices: NO POSTERS warning, coaching and TO-LET posters, gully cricket chalk.',
          svgs[9].els(), box(svgs[9]), words=True)
    piece('ShelfArt', 'The wooden shelf with crochet trim.', svgs[10].els(), box(svgs[10]))
    piece('TvArt', 'Shelf object: wooden TV with a lace cover.', svgs[11].els(), box(svgs[11]))
    piece('CassetteArt', 'Shelf object: cassette with a pencil.', svgs[12].els(), box(svgs[12]), words=True)
    piece('BrickPhoneArt', 'Shelf object: brick phone with a charm.', svgs[13].els(), box(svgs[13]))
    piece('ShopArt', 'The shutted shop (তামাশা স্টোর) with the cat on the counter.', svgs[14].els(), box(svgs[14]), words=True)

    seasons = svgs[15].els()
    names = {'poush': 'PoushArt', 'boishakh': 'BoishakhArt', 'eid': 'EidArt'}
    for g in seasons:
        key = re.search(r'\{\{(\w+)\}\}', g.attrs.get('style', '')).group(1)
        piece(names[key], f'Season decorations: {key} (sky box 390x330).', [g], box(svgs[15]))

    # rain and cheer overlays sit outside the scroll, after the grain filter.
    overlays = [n for n in walk(root) if n.tag == 'svg' and n not in svgs[:16]]
    for sv in overlays:
        if 'borsha' in sv.attrs.get('style', ''):
            piece('RainArt', 'Season decorations: borsha rain (screen box 390x844, falls on a 0.5s loop).', sv.els(), box(sv))
        elif sv.attrs.get('class') == 'cheer':
            piece('CheerArt', 'Confetti when the current comes back (screen box 390x844, falls once).', sv.els(), box(sv))

    if missing:
        sys.exit('colours missing from tokens and the art palette: ' + ', '.join(sorted(missing)))
    tags = sorted(used_tags - {'Svg', 'SvgText'})
    svg_import = ', '.join(tags + (['Text as SvgText'] if 'SvgText' in used_tags else []))
    word_type = '\n'.join(f'  {w}: string;' for w in WORDS if w in used_words)
    if 'en' in used_words: word_type += '\n  /** English sets its own size where a word runs wider. */\n  en: boolean;'
    head = f'''// Generated by packages/ui/scripts/port-mock-art.py from the home mock. Do not edit by hand.

import {{ memo }} from 'react';
import Svg, {{ {svg_import} }} from 'react-native-svg';
import {{ colors, fonts }} from '../../tokens';
import {{ art }} from '../../art/palette';

const c = colors('blackout');

export interface ArtProps {{
  /** Drawn width in px; height follows the art's box. */
  width: number;
}}

/** Words drawn inside the art, in the current language. */
export interface ArtWords {{
{word_type}
}}

'''
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(head + '\n'.join(pieces))
    print('wrote', os.path.relpath(OUT, ROOT), f'({os.path.getsize(OUT) // 1024} KB)')

main()
