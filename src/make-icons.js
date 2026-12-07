// Draws the app icon (original design: a ledger notebook with a yen mark) to PNGs in ./icons
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "icons");
const art = (bg, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="${round ? 112 : 0}" fill="${bg}"/>
  <rect x="150" y="118" width="226" height="276" rx="26" fill="#ffffff"/>
  <rect x="150" y="118" width="40" height="276" rx="20" fill="#ffe2d4"/>
  <g fill="#ff8a5b"><circle cx="170" cy="168" r="9"/><circle cx="170" cy="222" r="9"/><circle cx="170" cy="276" r="9"/><circle cx="170" cy="330" r="9"/></g>
  <g fill="none" stroke="#1f1f1f" stroke-width="24" stroke-linecap="round" stroke-linejoin="round">
    <path d="M232 182l51 70 51-70M283 252v92M240 268h86M240 306h86"/>
  </g>
</svg>`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  const shot = async (svg, size, file) => {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`);
    await p.locator("svg").screenshot({ path: path.join(OUT, file), omitBackground: true });
  };
  await shot(art("#ff8a5b", true), 192, "icon-192.png");
  await shot(art("#ff8a5b", true), 512, "icon-512.png");
  await shot(art("#ff8a5b", false), 512, "icon-maskable-512.png");
  await shot(art("#ff8a5b", false), 180, "apple-touch-icon.png");
  await b.close(); console.log("icons ok");
})();
