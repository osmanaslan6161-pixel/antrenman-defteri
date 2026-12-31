/* Mağaza görselleri, 6,9 inç (1320x2868): node betik/gorsel.mjs */
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { GPU, program, sun } from "./ortak.mjs";
const D = fileURLToPath(new URL("../magaza/", import.meta.url)); mkdirSync(D + "gorseller", { recursive: true });
const G = 864e5, now = Date.now(), k = (ad, kg, t) => ({ ad, ana: ad, birim: "", hs: 3, pay: 2, setler: t.map((x) => ({ kg, tekrar: x })) });
const antrenman = {}; [[17, 52.5], [13, 55], [10, 57.5], [6, 57.5], [3, 60]].forEach(([g, kg], i) => { antrenman["a" + i] = { gunId: "lower-b", gunAd: i % 2 ? "Lower B" : "Upper A", t: now - g * G, kayit: [k("Bench Press", kg, [10, 10, 10]), k("Lat Pulldown", kg - 5, [12, 11, 10]), k("Hip Thrust", kg + 40, [10, 10, 9]), k("Chest Supported Row", kg - 20, [10, 10, 9])] }; });
const gun = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-"); };
const plan = { [gun(1)]: { ad: "", kaynak: "lower-a", hareketler: program["lower-a"].hareketler.slice(0, 5) }, [gun(3)]: { ad: "", kaynak: "upper-b" } };
const srv = await sun(3302), b = await chromium.launch(GPU);
const P = [
  ["Bugünün antrenmanı hazır", async () => {}],
  ["Hareketi 3 boyutlu izle", async (p) => { await p.locator("[data-a=ac][data-h=upper-a-2]").click(); }],
  ["Kilonu nedeniyle önerir", async (p) => { await p.locator("[data-a=ac][data-h=upper-a-2]").click(); await p.evaluate(() => scrollTo(0, 330)); }],
  ["Günlerini önceden planla", async (p) => { await p.locator(`.pls [data-v='${gun(1)}']`).click(); }],
  ["Kaldırdığın kiloları gör", async (p) => { await p.locator("[data-a=sekme][data-v=gec]").click(); await p.locator("[data-a=hgec][data-ad='Bench Press']").click(); }],
];
try {
  await Promise.all(P.map(async ([yazi, git], i) => {
    const c = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, colorScheme: "light" }), p = await c.newPage(); p.setDefaultTimeout(20000);
    await p.addInitScript((s) => { localStorage["ant.S"] = s; localStorage.antno = "5"; }, JSON.stringify({ program, antrenman, agri: {}, plan }));
    await p.goto("http://localhost:3302/"); await p.locator("[data-a=basla]").waitFor(); await git(p); await p.waitForTimeout(6000);
    const img = (await p.screenshot({ type: "jpeg", quality: 95 })).toString("base64"), q = await (await b.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 })).newPage();
    await q.goto("http://localhost:3302/lib/yazi.css"); await q.setContent(`<link rel=stylesheet href="http://localhost:3302/lib/yazi.css"><body style="margin:0;height:956px;overflow:hidden;background:${i % 2 ? "#ffd21f" : "#0c2f9e"};color:${i % 2 ? "#151515" : "#fff"}"><div style="font:700 52px/1 'Barlow Condensed';text-align:center;padding:44px 24px 0;height:150px;box-sizing:border-box;text-wrap:balance">${yazi}</div><img src="data:image/jpeg;base64,${img}" style="display:block;width:404px;margin:14px auto 0;border-radius:34px;border:7px solid #15171a;box-sizing:border-box">`);
    await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(400); await q.screenshot({ path: `${D}gorseller/${i + 1}.png` });
  }));
} finally { await b.close(); srv.close(); }
