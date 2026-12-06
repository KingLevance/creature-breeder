// Before | after pairs of the grown-up art style on random creatures: npx tsx tools/review/style.ts out.png [stage] [seed]
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { ELEMENT_IDS } from '../../src/game/data/elements';
import { SKELETONS, express, mulberry32, wildGenome } from '../../src/game/genome';
import { drawCreature, setArtStyle, shapesToSvg } from '../../src/render/creature';
const [out = '/tmp/style.png', st = '3', seed = '1'] = process.argv.slice(2);
const cell = Number(process.env.CELL ?? 200), pairs = Number(process.env.COLS ?? 3), rows = Number(process.env.ROWS ?? 4);
let svg = '';
for (let n = 0; n < pairs * rows; n++) {
  const sk = SKELETONS[n % SKELETONS.length];
  const g = wildGenome(mulberry32(Number(seed) * 1000 + n * 17), { els: ELEMENT_IDS, quality: 0.6, skels: [sk] });
  const ph = express(g), x = (n % pairs) * (cell * 2 + 14), y = Math.floor(n / pairs) * cell;
  [false, true].forEach((cool, j) => {
    setArtStyle(cool);
    svg += shapesToSvg(drawCreature(ph, { stage: Number(st), phase: 0.1 }), cell).replace('<svg ', `<svg x="${x + j * cell}" y="${y}" `);
  });
  svg += `<rect x="${x + cell * 2 + 5}" y="${y}" width="4" height="${cell}" fill="#2c2452"/>`;
}
setArtStyle(false);
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${pairs * (cell * 2 + 14)}" height="${rows * cell}"><rect width="100%" height="100%" fill="#4a3d86"/>${svg}</svg>`).render().asPng());
console.log(out);
