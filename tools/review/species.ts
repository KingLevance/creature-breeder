// Each designed species across its life stages, plus an attack pose: npx tsx tools/review/species.ts out.png
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { ELEMENT_IDS } from '../../src/game/data/elements';
import { SPECIES } from '../../src/game/data/species';
import { express, mulberry32, wildGenome } from '../../src/game/genome';
import { drawCreature, shapesToSvg } from '../../src/render/creature';
const out = process.argv[2] ?? '/tmp/species.png', cell = Number(process.env.CELL ?? 220);
const cols: [string, object][] = [['baby', { stage: 0 }], ['young', { stage: 1 }], ['adult', { stage: 2 }], ['elder', { stage: 3 }], ['legend', { stage: 4 }], ['attack', { stage: 3, pose: 'attack' }]];
let svg = '';
SPECIES.forEach((sp, r) => {
  const g = wildGenome(mulberry32(42 + r), { els: ELEMENT_IDS, quality: 0.5 });
  g.species = [sp.id, sp.id]; g.girth = [0, 0]; g.height = [0, 0]; g.torso = [0, 0]; g.neck = [0, 0]; g.headSize = [0, 0]; g.bodyLen = [0, 0]; g.shiny = [0, 0];
  const ph = express(g);
  cols.forEach(([name, o], c) => {
    const x = c * cell, y = r * cell;
    svg += shapesToSvg(drawCreature(ph, { phase: 0.1, ...o } as any), cell).replace('<svg ', `<svg x="${x}" y="${y}" `);
    if (r === 0) svg += `<text x="${x + 6}" y="${y + 16}" font-family="DejaVu Sans" font-size="13" fill="#fff">${name}</text>`;
    if (c === 0) svg += `<text x="${x + 6}" y="${y + cell - 8}" font-family="DejaVu Sans" font-size="14" fill="#fff">${sp.name}</text>`;
  });
});
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols.length * cell}" height="${SPECIES.length * cell}"><rect width="100%" height="100%" fill="#4a3d86"/>${svg}</svg>`).render().asPng());
console.log(out);
