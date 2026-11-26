// One row per body form of a plan, five random creatures each: npx tsx tools/review/forms.ts out.png [plan] [stage]
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { ELEMENT_IDS } from '../../src/game/data/elements';
import { formsOf } from '../../src/game/data/forms';
import { Skeleton, express, mulberry32, wildGenome } from '../../src/game/genome';
import { drawCreature, shapesToSvg } from '../../src/render/creature';
const [out = '/tmp/forms.png', plan = 'quad', st = '3'] = process.argv.slice(2);
const cell = Number(process.env.CELL ?? 180), cols = Number(process.env.COLS ?? 5);
const only = process.env.ONLY?.split(',');
const ids = ['base', ...formsOf(plan as Skeleton).map(f => f.id)].filter(id => !only || only.includes(id));
let svg = '';
ids.forEach((id, r) => {
  for (let c = 0; c < cols; c++) {
    const g = wildGenome(mulberry32(5000 + c * 31 + r), { els: ELEMENT_IDS, quality: 0.5, skels: [plan as Skeleton] });
    g.skel = [plan as Skeleton, plan as Skeleton]; g.form = [id, id];
    if (process.env.WINGS) g.wings = [process.env.WINGS, process.env.WINGS];
    if (c === 0) { g.girth = [0, 0]; g.height = [0, 0]; g.torso = [0, 0]; g.neck = [0, 0]; g.headSize = [0, 0]; g.bodyLen = [0, 0]; g.wings = ['none', 'none']; g.stance = [0, 0]; }
    const x = c * cell, y = r * cell;
    svg += shapesToSvg(drawCreature(express(g), { stage: Number(st), phase: 0.1 }), cell).replace('<svg ', `<svg x="${x}" y="${y}" `);
    if (c === 0) svg += `<text x="${x + 5}" y="${y + 15}" font-family="DejaVu Sans" font-size="13" fill="#fff">${id}</text>`;
  }
});
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell}" height="${ids.length * cell}"><rect width="100%" height="100%" fill="#4a3d86"/>${svg}</svg>`).render().asPng());
console.log(out);
