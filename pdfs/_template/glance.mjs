// PDF glance assets for reels.
// Usage: node pdfs/_template/glance.mjs pdfs/<keyword> [front back1 back2]
// Reads <dir>/index.html (the PDF source) and writes <dir>/glance/:
//   page-N.png      every page, 1240 px wide (crisp in a 1080x1920 reel)
//   fan.png         1080x1350 transparent: front page with two pages fanned behind it
//   fan-<i>.png     the same fan built up one page at a time (for a 3-beat reveal)
// Needs: system Google Chrome + playwright-core from ~/lemo-opuscar/node_modules.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';

const require = createRequire(process.env.HOME + '/lemo-opuscar/package.json');
const { chromium } = require('playwright-core');
const dir = path.resolve(process.argv[2] || '.');
const [front, b1, b2] = (process.argv.slice(3).length ? process.argv.slice(3) : ['1', '3', '2']).map(Number);
const out = path.join(dir, 'glance');
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 1240 / 794 });
await page.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await page.emulateMedia({ media: 'print' });
await page.evaluate(() => document.fonts.ready);
const els = await page.$$('.page');
for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(out, `page-${i + 1}.png`) });

const img = n => 'data:image/png;base64,' + fs.readFileSync(path.join(out, `page-${n}.png`)).toString('base64');
const fan = (layers) => `<!DOCTYPE html><html><head><style>
  html,body{margin:0;background:transparent}
  .stage{position:relative;width:1080px;height:1350px}
  .pg{position:absolute;left:50%;top:50%;width:620px;height:877px;border-radius:10px;overflow:hidden;
      box-shadow:0 30px 60px rgba(7,26,77,.35),0 0 0 1px rgba(7,26,77,.12)}
  .pg img{width:100%;height:100%;display:block}
  .b1{transform:translate(-50%,-50%) translate(-190px,30px) rotate(-9deg)}
  .b2{transform:translate(-50%,-50%) translate(190px,30px) rotate(9deg)}
  .f{transform:translate(-50%,-50%) translate(0,-10px)}
</style></head><body><div class="stage">
  ${layers.includes('b1') ? `<div class="pg b1"><img src="${img(b1)}"></div>` : ''}
  ${layers.includes('b2') ? `<div class="pg b2"><img src="${img(b2)}"></div>` : ''}
  ${layers.includes('f') ? `<div class="pg f"><img src="${img(front)}"></div>` : ''}
</div></body></html>`;

const p2 = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
const steps = [['f'], ['f', 'b1'], ['f', 'b1', 'b2']];
for (let i = 0; i < steps.length; i++) {
  await p2.setContent(fan(steps[i]));
  await p2.waitForLoadState('load');
  await p2.screenshot({ path: path.join(out, `fan-${i + 1}.png`), omitBackground: true });
}
fs.copyFileSync(path.join(out, 'fan-3.png'), path.join(out, 'fan.png'));
await browser.close();
console.log(`glance: ${els.length} pages + fan.png in ${out}`);
