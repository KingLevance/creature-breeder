// Each redrawn form next to the sprite it was traced from: npx tsx tools/review/traced.ts out.png
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { TRACED } from '../../src/game/data/traced';
const out = process.argv[2] ?? '/tmp/traced.png', cell = 230, ids = Object.keys(TRACED), cols = 3;
let svg = '';
ids.forEach((id, n) => {
  const t = TRACED[id], s = 200 / Math.max(t.w, t.h), x = (n % cols) * cell * 2, y = Math.floor(n / cols) * cell;
  const png = 'data:image/png;base64,' + readFileSync(`assets/creatures/${id}.png`).toString('base64');
  svg += `<image href="${png}" x="${x + 15}" y="${y + 15 + 200 - t.h * s}" width="${t.w * s}" height="${t.h * s}"/>`;
  svg += `<g transform="translate(${x + cell + 15} ${y + 15 + 200 - t.h * s}) scale(${s})">`;
  for (const part of Object.values(t.parts)) for (const [d, fill] of part.shapes) svg += `<path d="${d}" fill="${fill}"/>`;
  svg += '</g>';
});
const rows = Math.ceil(ids.length / cols);
writeFileSync(out, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell * 2}" height="${rows * cell}"><rect width="100%" height="100%" fill="#4a3d86"/>${svg}</svg>`).render().asPng());
console.log(out);
