// Redrawn lines in their poses: npx tsx tools/review/traced_poses.ts out.png
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { ELEMENT_IDS } from '../../src/game/data/elements';
import { express, mulberry32, wildGenome } from '../../src/game/genome';
import { drawCreature, shapesToSvg } from '../../src/render/creature';
const out = process.argv[2] ?? '/tmp/poses.png', cell = 150;
const lines: string[] = (process.env.LINES ?? 'agnite,agnite_spark,wrougon,wrougon_wyrm,tweesher,tweesher_void').split(',');
const cols: [string, object][] = [['baby', { stage: 0 }], ['adult', { stage: 2 }], ['walk', { stage: 2, walking: true, phase: 0.25 }], ['walk', { stage: 2, walking: true, phase: 0.75 }],
  ['attack', { stage: 2, pose: 'attack' }], ['hurt', { stage: 2, pose: 'hurt' }], ['legend', { stage: 4 }], ['KO', { stage: 4, ko: true }]];
let svg = '';
lines.forEach((id, r) => {
  const ph = { ...express(wildGenome(mulberry32(5), { els: ELEMENT_IDS, quality: 0.5 })), line: id, height: 0 };
  cols.forEach(([name, o], c) => {
    svg += shapesToSvg(drawCreature(ph, { phase: 0, ...o } as any), cell).replace('<svg ', `<svg x="${c * cell}" y="${r * cell}" `);
    if (r === 0) svg += `<text x="${c * cell + 4}" y="12" font-family="DejaVu Sans" font-size="11" fill="#fff">${name}</text>`;
  });
});
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols.length * cell}" height="${lines.length * cell}"><rect width="100%" height="100%" fill="#4a3d86"/>${svg}</svg>`).render().asPng());
console.log(out);
