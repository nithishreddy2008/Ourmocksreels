// Screenshot each A4 page of index.html to preview/page-N.png (uses system Chrome via playwright-core).
import { createRequire } from 'module';
const require = createRequire(process.env.HOME + '/lemo-opuscar/package.json');
const { chromium } = require('playwright-core');
import { fileURLToPath } from 'url'; const dir = fileURLToPath(new URL('.', import.meta.url));
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
await p.goto(new URL('index.html', import.meta.url).href);
await p.emulateMedia({ media: 'print' });
await p.evaluate(() => document.fonts.ready);
const pages = await p.$$('.page');
for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${dir}preview/page-${i + 1}.png` });
// font check
console.log(await p.evaluate(() => ['Newsreader','Bricolage Grotesque','DM Mono'].map(f => f + ':' + document.fonts.check(`12px "${f}"`)).join(' ')));
await b.close();
console.log('pages', pages.length);
