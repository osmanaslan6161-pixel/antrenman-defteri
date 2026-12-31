/* Uygulama simgesi ve açılış ekranı */
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const A = new URL("../ios/App/App/Assets.xcassets/", import.meta.url), yol = (a) => new URL(a, A);
const img = "data:image/webp;base64," + readFileSync(new URL("../../Antrenman/sporcu/afis1.webp", import.meta.url)).toString("base64");
const { fileURLToPath } = await import("node:url");
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
await p.setContent(`<body style="margin:0;height:1024px;overflow:hidden;background:radial-gradient(75% 75% at 50% 42%,#5b91ff,#1b4fe0 55%,#0c2f9e)"><img src="${img}" style="position:absolute;height:1780px;left:50%;top:-20px;transform:translateX(-50%)">`);
await p.waitForTimeout(400); await p.screenshot({ path: fileURLToPath(yol("AppIcon.appiconset/AppIcon-512@2x.png")) });
await p.setViewportSize({ width: 2732, height: 2732 });
await p.setContent(`<body style="margin:0;height:2732px;background:radial-gradient(1200px 1700px at 50% 42%,#4b84ff,#1b4fe0 48%,#0c2f9e)">`);
for (const s of ["", "-1", "-2"]) await p.screenshot({ path: fileURLToPath(yol(`Splash.imageset/splash-2732x2732${s}.png`)) });
await b.close();
