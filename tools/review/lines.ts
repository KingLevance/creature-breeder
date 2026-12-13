// Random wild creatures drawn with their sprite lines, at each life stage and knocked out: npx tsx tools/review/lines.ts out.png
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { ELEMENT_IDS } from '../../src/game/data/elements';
import { express, mulberry32, wildGenome } from '../../src/game/genome';
import { IMG, drawCreature, shapesToSvg } from '../../src/render/creature';
IMG.href = k => 'data:image/png;base64,' + readFileSync(`assets/creatures/${k}.png`).toString('base64');
const out = process.argv[2] ?? '/tmp/lines.png', cell = 150, rows = 6;
const cols: object[] = [{ stage: 0 }, { stage: 1 }, { stage: 2 }, { stage: 3 }, { stage: 4 }, { stage: 3, ko: true }];
let svg = '';
for (let r = 0; r < rows; r++) {
  const ph = express(wildGenome(mulberry32(300 + r * 7), { els: ELEMENT_IDS, quality: 0.5 }));
  cols.forEach((o, c) => {
    svg += shapesToSvg(drawCreature(ph, { phase: 0, ...o } as any), cell).replace('<svg ', `<svg x="${c * cell}" y="${r * cell}" `);
    if (c === 0) svg += `<text x="4" y="${r * cell + 14}" font-family="DejaVu Sans" font-size="12" fill="#fff">${ph.el1} ${ph.line ?? '-'}</text>`;
  });
}
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols.length * cell}" height="${rows * cell}"><rect width="100%" height="100%" fill="#4a3d86"/>${svg}</svg>`).render().asPng());
console.log(out);
