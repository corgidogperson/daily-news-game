// Make the wide link preview images (Facebook and LinkedIn want about 1200×627): node tools/share.js games/<slug>
//   preview.jpg  for links to the game itself: title and the first sentence of the dek
//   share.jpg    for challenge links: "Klarer du å slå meg i …?"
// Reads the text from games/games.js and the picture from the game's thumb.jpg.
// Without a folder it makes the images that are missing, for every game.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
global.window = {};
require(path.join(root, 'games/games.js'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const only = process.argv[2] && path.basename(path.resolve(process.argv[2]));
const dirOf = g => path.join(root, 'games', g.slug);
const games = window.GAMES.filter(g => !only || g.slug === only);
const firstSentence = s => s.split(/(?<=[.!?])\s/)[0];
const kinds = [
  { file: 'preview.jpg', kick: 'Dagens nyhetsspill', head: g => g.title, lede: g => firstSentence(g.dek) },
  { file: 'share.jpg', kick: 'Du er utfordret', head: g => `Klarer du å slå meg i «${g.title}»?` }
];
if (only && !games.length) { console.error('Not in games/games.js: ' + only); process.exit(1); }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 627 }, deviceScaleFactor: 1 });
  for (const g of games) for (const k of kinds) {
    const out = path.join(dirOf(g), k.file);
    if (!only && fs.existsSync(out)) continue;
    const img = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(dirOf(g), 'thumb.jpg')).toString('base64');
    await page.setContent(`<!DOCTYPE html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Source+Serif+4:opsz,wght@8..60,800&display=swap" rel="stylesheet">
<style>
  * { box-sizing:border-box; margin:0; }
  body { width:1200px; height:627px; overflow:hidden; position:relative; background:#0b2545; color:#fff; font-family:Archivo, system-ui, sans-serif; }
  .bg { position:absolute; inset:-60px; background:url(${img}) center/cover; filter:blur(28px) saturate(1.2); }
  .shade { position:absolute; inset:0; background:linear-gradient(90deg, rgba(5,10,24,.9) 45%, rgba(5,10,24,.35)); }
  .txt { position:absolute; left:64px; top:0; bottom:0; width:640px; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; }
  .kick { font-weight:800; font-size:28px; letter-spacing:.02em; background:#c8102e; padding:8px 18px; border-radius:6px; }
  h1 { font:800 84px/1.02 "Source Serif 4", Georgia, serif; margin:26px 0 22px; letter-spacing:-.01em; }
  .lede { max-width:570px; text-wrap:balance; font-weight:700; font-size:31px; line-height:1.32; margin-bottom:26px; }
  .site { font-weight:700; font-size:30px; opacity:.9; }
  .shot { position:absolute; right:84px; top:50%; height:540px; transform:translateY(-50%) rotate(3deg); border:10px solid #fff; border-radius:14px; box-shadow:0 30px 70px rgba(0,0,0,.6); }
</style>
<div class="bg"></div><div class="shade"></div>
<div class="txt"><div class="kick">${esc(k.kick)}</div><h1>${esc(k.head(g))}</h1>${k.lede ? `<div class="lede">${esc(k.lede(g))}</div>` : ''}<div class="site">nyhetsspill.no</div></div>
<img class="shot" src="${img}">`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      const h = document.querySelector('h1');
      for (let px = 84; px > 40 && (h.scrollWidth > 640 || h.offsetHeight > 350); px -= 4) h.style.fontSize = px + 'px';
    });
    await page.screenshot({ path: out, type: 'jpeg', quality: 84 });
    console.log('Wrote games/' + g.slug + '/' + k.file);
  }
  await browser.close();
})();
