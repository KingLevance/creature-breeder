"""Pick creature lines from the open-source Tuxemon project (art under CC0 / CC BY / CC BY-SA), export their front
sprites for the game, and write the line data and the credits.

  python3 tools/art/import_tuxemon.py <tuxemon checkout> [--sheet out.png]
"""
import collections, glob, json, os, re, sys
import yaml
from PIL import Image

TUX = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_IMG = os.path.join(REPO, 'assets', 'creatures')
PER_ELEMENT = 3
SCALE = 4

# ---- licences: only lines whose every sprite is credited under one of these
txt = open(os.path.join(TUX, 'ATTRIBUTIONS.md')).read()
sec = txt[txt.index('## CORES'):txt.index('### Bubbles')]
credit = {}
for e in re.split(r'\n(?=\* )', sec):
    m = re.match(r'\* \["?([^"\]]+)"?\]', e)
    if not m: continue
    l = re.findall(r'(CC0|CC[ -]BY[ -]SA[ -]?[\d.]*|CC[ -]BY[ -]?[\d.]*|OGA[ -]BY[ -]?[\d.]*|public domain)', e, re.I)
    if l: credit[m.group(1).strip().lower()] = (l[0].strip().rstrip('.').upper().replace('CC-', 'CC ').replace('-', ' '), ' '.join(e.split()))

# ---- monsters and their evolution lines
mons = {}
for f in glob.glob(os.path.join(TUX, 'mods/tuxemon/db/monster/*.yaml')):
    d = yaml.safe_load(open(f)); mons[d['slug']] = d
def chain(slug):
    h = {x['slug']: x for x in mons[slug].get('history') or [{'slug': slug, 'evolves_from': [], 'evolves_into': []}]}
    roots = [s for s, x in h.items() if not x.get('evolves_from')]
    if not roots: return [slug]
    out, cur = [], roots[0]
    while cur and cur not in out:
        out.append(cur); nx = (h.get(cur) or {}).get('evolves_into') or []
        cur = nx[0] if nx else None
    return out
lines, seen = [], set()
for s in sorted(mons):
    if s in seen: continue
    c = [x for x in chain(s) if x in mons]
    if not c: continue
    seen.update(c)
    ok = all(x in credit and os.path.exists(os.path.join(TUX, f'mods/tuxemon/gfx/sprites/battle/{x}-sheet.png')) for x in c)
    if ok and 1 <= len(c) <= 3: lines.append(c)

# ---- the roster, picked by eye from the credited lines (weak or odd designs left out). A recolour makes an element
# variant of a line, the way regional forms work: (target hue in degrees or None to keep, saturation ×, brightness ×).
ROSTER = [
    ('plain', ['propellercat'], None),
    ('terra', ['pilthropus'], None),
    ('terra', ['sludgehog'], None),
    ('stone', ['selket', 'selmatek'], (None, 0.25, 0.92)),
    ('tide', ['dollfin', 'bigfin'], None),
    ('verdant', ['anoleaf', 'gectile', 'velocitile'], None),
    ('verdant', ['lambert', 'legko', 'moloch'], None),
    ('ember', ['agnite', 'agnidon', 'agnigon'], None),
    ('gale', ['noctula', 'noctalo'], None),
    ('swarm', ['vamporm', 'dracune', 'fluttaflap'], None),
    ('brawn', ['chillimp', 'snowrilla'], (14, 1.15, 0.95)),
    ('frost', ['tweesher', 'heronquak', 'eaglace'], None),
    ('frost', ['chillimp', 'snowrilla'], None),
    ('spark', ['agnite', 'agnidon', 'agnigon'], (48, 1.1, 1.08)),
    ('venom', ['cairfrey', 'possessun'], None),
    ('forge', ['wrougon', 'allagon', 'ferricran'], None),
    ('forge', ['merlicun', 'firomenis'], None),
    ('mind', ['cateye'], (322, 1.2, 1.0)),
    ('shade', ['noctula', 'noctalo'], (262, 0.45, 0.62)),
    ('spirit', ['djinnbo'], None),
    ('glimmer', ['chloragon', 'sapragon', 'dragarbor'], (330, 0.9, 1.08)),
    ('wyrm', ['wrougon', 'allagon', 'ferricran'], (248, 1.25, 0.95)),
    ('radiant', ['cardiling', 'cardiwing', 'cardinale'], (46, 1.0, 1.15)),
    ('void', ['tweesher', 'heronquak', 'eaglace'], (258, 0.9, 0.55)),
]
ELS = ['plain', 'terra', 'stone', 'tide', 'verdant', 'ember', 'gale', 'swarm', 'brawn', 'frost', 'spark', 'venom', 'forge', 'mind', 'shade', 'spirit', 'glimmer', 'wyrm', 'radiant', 'void']
picked = {e: [] for e in ELS}
for el, l, rc in ROSTER:
    assert all(x in credit for x in l), l
    picked[el].append((l, rc))
EL_NAME = {'stone': 'Stone', 'brawn': 'Brawn', 'spark': 'Volt', 'mind': 'Psy', 'shade': 'Dusk', 'glimmer': 'Fae', 'wyrm': 'Wyrm', 'radiant': 'Sun', 'void': 'Void'}

def recolour(im, rc):
    """Shift the sprite's colours: its main hue onto the target, saturation and brightness scaled; greys stay grey."""
    import colorsys
    hue, sat, val = rc
    px = im.load(); w, h = im.size
    if hue is not None:
        acc = [0.0, 0.0, 0.0]
        import math
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a < 128: continue
                hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                wgt = ss * vv
                acc[0] += math.cos(hh * 6.2832) * wgt; acc[1] += math.sin(hh * 6.2832) * wgt; acc[2] += wgt
        main = (math.atan2(acc[1], acc[0]) / 6.2832) % 1
        shift = (hue / 360 - main) % 1
    recolour.last = (shift if hue is not None else 0, sat, val)
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0: continue
            hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if hue is not None and ss > 0.12: hh = (hh + shift) % 1
            ss = min(1, ss * sat); vv = min(1, vv * val)
            r2, g2, b2 = colorsys.hsv_to_rgb(hh, ss, vv)
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return im

# ---- export sprites: the front view, trimmed, turned to face right, scaled up with hard pixels
os.makedirs(OUT_IMG, exist_ok=True)
for f in glob.glob(os.path.join(OUT_IMG, '*.png')): os.remove(f)
out_lines, credits_used, sizes = [], [], {}
credited = set()
for el in ELS:
    for l, rc in picked[el]:
        forms = []
        for slug in l:
            im = Image.open(os.path.join(TUX, f'mods/tuxemon/gfx/sprites/battle/{slug}-sheet.png')).convert('RGBA').crop((0, 0, 64, 64))
            bb = im.getbbox() or (0, 0, 64, 64)
            im = im.crop(bb).transpose(Image.FLIP_LEFT_RIGHT)
            key = slug if rc is None else f'{slug}_{el}'
            if rc is not None: im = recolour(im, rc)
            im.resize((im.size[0] * SCALE, im.size[1] * SCALE), Image.NEAREST).save(os.path.join(OUT_IMG, f'{key}.png'))
            name = slug.replace('_', ' ').title() if rc is None else f'{EL_NAME[el]} {slug.title()}'
            forms.append({'slug': key, 'name': name, 'w': im.size[0], 'h': im.size[1], **({'rc': [round(v, 4) for v in recolour.last]} if rc is not None else {})})
            sizes[key] = im.size
            if slug not in credited: credited.add(slug); credits_used.append((slug, credit[slug][0], credit[slug][1]))
        out_lines.append({'id': forms[0]['slug'], 'el': el, 'forms': forms})

ts = ['// Generated by tools/art/import_tuxemon.py from the Tuxemon project. Do not edit by hand.',
      "import type { ElementId } from './elements';", '',
      '/** A form of a line: its sprite (assets/creatures/<slug>.png) and the sprite\'s size in original pixels. */',
      'export interface LineForm { slug: string; name: string; w: number; h: number; /** Recolour: hue shift 0..1, saturation ×, brightness ×. */ rc?: [number, number, number] }',
      '/** A creature line: one to three forms it grows through, and the element it belongs to. */',
      'export interface LineDef { id: string; el: ElementId; forms: LineForm[] }', '',
      'export const LINES: LineDef[] = ' + json.dumps(out_lines, indent=1) + ';', '',
      'export const lineDef = (id: string | undefined) => (id ? LINES.find(l => l.id === id) : undefined);',
      '/** The lines of an element. */', "export const linesOf = (el: ElementId) => LINES.filter(l => l.el === el);", '']
open(os.path.join(REPO, 'src/game/data/lines.ts'), 'w').write('\n'.join(ts))
req = ['// Generated by tools/art/import_tuxemon.py. Do not edit by hand.', '/* eslint-disable */',
       'export const SPRITES: Record<string, number> = {'] + [f"  '{k}': require('../../assets/creatures/{k}.png')," for k in sizes] + ['};', '']
open(os.path.join(REPO, 'src/ui/sprites.ts'), 'w').write('\n'.join(req))
cr = ['# Creature art credits', '', 'The creature sprites in `assets/creatures/` come from the open-source game Tuxemon',
      '(https://github.com/Tuxemon/Tuxemon). They were trimmed, mirrored to face right and scaled up 4x; nothing else was',
      'changed. Each is used under the licence given below, as credited in Tuxemon\'s ATTRIBUTIONS.md.', '']
cr += [f'- {line}' for _, _, line in credits_used]
open(os.path.join(REPO, 'assets/creatures/CREDITS.md'), 'w').write('\n'.join(cr) + '\n')
json.dump([{'name': s.replace('_', ' ').title(), 'licence': lic, 'text': t} for s, lic, t in credits_used], open(os.path.join(REPO, 'src/game/data/art_credits.json'), 'w'))
print('lines', len(out_lines), 'sprites', len(sizes), {e: len(v) for e, v in picked.items()})

if '--sheet' in sys.argv:
    path = sys.argv[sys.argv.index('--sheet') + 1]
    S = 96; sheet = Image.new('RGBA', (S * 3 * PER_ELEMENT + 70, S * len(ELS)), (74, 61, 134, 255))
    for r, el in enumerate(ELS):
        for c, (l, rc) in enumerate(picked[el]):
            for j, slug in enumerate(l):
                im = Image.open(os.path.join(OUT_IMG, f'{slug if rc is None else slug + "_" + el}.png')); im.thumbnail((S - 6, S - 6), Image.NEAREST)
                sheet.alpha_composite(im, (70 + (c * 3 + j) * S + (S - im.size[0]) // 2, r * S + S - 4 - im.size[1]))
    from PIL import ImageDraw
    dr = ImageDraw.Draw(sheet)
    for r, el in enumerate(ELS): dr.text((4, r * S + S // 2), el, fill=(255, 255, 255, 255))
    sheet.save(path); print(path, sheet.size)
