/* Canlı bağlantıyı girişsiz dener: node betik/canli.mjs */
import { chromium } from "@playwright/test"; import { GPU } from "./ortak.mjs";
const U = "https://osmanaslan6161-pixel.github.io/antrenman-defteri/", b = await chromium.launch(GPU), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, acceptDownloads: true }), p = await c.newPage(), h = [];
p.setDefaultTimeout(20000); p.on("pageerror", (e) => h.push(e.message)); p.on("console", (m) => m.type() === "error" && h.push(m.text())); p.on("response", (r) => r.status() > 399 && h.push(r.status() + " " + r.url()));
try {
  await p.goto(U); await p.locator("[data-a=hazirpr]").click(); await p.locator("[data-a=basla]").waitFor(); await p.reload(); await p.locator("[data-a=basla]").waitFor(); await p.waitForTimeout(6000); await p.screenshot({ path: "test-results/canli.png" });
  await p.locator("[data-a=sekme][data-v=gec]").click(); await p.locator("[data-a=ayar]").click(); const d = p.waitForEvent("download"); await p.locator("[data-a=yedek]").click(); console.log("yedek:", (await d).suggestedFilename());
} catch (e) { h.push(e.message); } await b.close(); console.log(h.length ? h : "canlı geçti");
