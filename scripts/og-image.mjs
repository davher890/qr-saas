// Renders public/og-image.png (1200×630), the social share image, in the site's
// risograph style. Run: node scripts/og-image.mjs  (needs Google Chrome installed)
import { execFileSync } from "node:child_process"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { QRCodeSVG } from "qrcode.react"

const qr = (color) => renderToStaticMarkup(createElement(QRCodeSVG, { value: "https://qrhubapp.com", size: 300, fgColor: color, bgColor: "transparent", marginSize: 0 }))

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,900&family=Martian+Mono:wdth,wght@87.5,400&display=block" rel="stylesheet">
<style>
  :root { --paper:#f3eee4; --ink:#171512; --pink:#ff3fa4; --blue:#0b6bd3; --yellow:#ffdf3d; }
  * { margin:0; box-sizing:border-box; }
  body { width:1200px; height:630px; overflow:hidden; background:var(--paper); color:var(--ink); font-family:Archivo; position:relative; }
  .dots { position:absolute; left:-90px; top:-60px; width:560px; height:560px; background-image:radial-gradient(var(--pink) 2.4px, transparent 3px); background-size:13px 13px; mask-image:radial-gradient(closest-side,#000 30%,transparent); opacity:.75; }
  .wrap { position:absolute; inset:0; padding:64px 72px; display:flex; justify-content:space-between; align-items:center; }
  .tag { display:inline-block; font-family:"Martian Mono"; font-stretch:87.5%; font-size:22px; letter-spacing:.04em; text-transform:uppercase; background:var(--yellow); border:3px solid var(--ink); padding:6px 14px; }
  h1 { margin-top:34px; font-size:128px; line-height:.88; font-weight:900; font-stretch:125%; letter-spacing:-.02em; text-transform:uppercase; text-shadow:-6px 5px 0 var(--pink); }
  .sub { margin-top:34px; font-family:"Martian Mono"; font-stretch:87.5%; font-size:26px; letter-spacing:.03em; }
  .sub b { background:var(--ink); color:var(--paper); padding:4px 10px; font-weight:400; }
  .poster { position:relative; transform:rotate(-3deg); background:var(--paper); border:4px solid var(--ink); box-shadow:14px 14px 0 var(--ink); padding:26px; }
  .poster .plate { position:relative; width:300px; height:300px; }
  .poster .plate svg { position:absolute; inset:0; }
  .poster .plate svg:first-child { transform:translate(6px,5px); opacity:.85; }
  .poster .plate svg:last-child { mix-blend-mode:multiply; }
  .scan { position:absolute; left:-14px; right:-14px; top:47%; height:5px; background:var(--pink); box-shadow:0 0 22px 6px rgba(255,63,164,.5); }
</style></head><body>
<div class="dots"></div>
<div class="wrap">
  <div>
    <span class="tag">Free · Dynamic · Analytics · UTM</span>
    <h1>QR Code<br>Hub</h1>
    <p class="sub"><b>qrhubapp.com</b></p>
  </div>
  <div class="poster"><div class="plate">${qr("#ff3fa4")}${qr("#171512")}</div><div class="scan"></div></div>
</div>
</body></html>`

const dir = mkdtempSync(join(tmpdir(), "og-"))
const page = join(dir, "og.html")
writeFileSync(page, html)
const out = resolve("public/og-image.png")
execFileSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1200,630",
  "--virtual-time-budget=5000", `--screenshot=${out}`, `file://${page}`,
], { stdio: "ignore" })
console.log("wrote", out)
