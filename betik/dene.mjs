/* Mağaza sürümünü telefon boyutunda, dış bağlantı kapalı dener: node betik/dene.mjs [görüntü klasörü] */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { GPU, program, sun } from "./ortak.mjs";
const out = process.argv[2], srv = await sun(3301), b = await chromium.launch(GPU);
const sayfa = async (o = {}) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...o }), p = await c.newPage();
  p.setDefaultTimeout(10000); p.hata = []; p.dis = [];
  p.on("pageerror", (e) => p.hata.push(e.stack)); p.on("console", (m) => { if (m.type() === "error") p.hata.push(m.text()); });
  await c.route((u) => u.hostname !== "localhost", (r) => { p.dis.push(r.request().url()); r.abort(); });
  await p.goto("http://localhost:3301/"); await p.locator(".vit").waitFor(); return p; };
const S = (p) => p.evaluate(() => JSON.parse(localStorage["ant.S"] || "{}")), sak = async (p, n) => { if (out) await p.screenshot({ path: `${out}/${n}.png` }); };
const yukle = async (p, metin) => { const f = p.waitForEvent("filechooser"); await p.locator("[data-a=yukle]:visible").click(); await (await f).setFiles({ name: "y.json", mimeType: "application/json", buffer: Buffer.from(metin) }); };
const ayar = async (p) => { await p.locator("[data-a=sekme][data-v=gec]").click(); await p.locator("[data-a=ayar]").first().click(); };
let yedek;
try {
  await Promise.all([(async () => {
    const p = await sayfa(); await p.waitForTimeout(800); await sak(p, "1-ilk");
    assert.equal(await p.evaluate(() => document.fonts.check("700 20px 'Barlow Condensed'", "ŞĞİı")), true);
    await p.locator("[data-a=hazirpr]").click(); await p.locator("[data-a=basla]").waitFor(); assert.equal(await p.locator("h1").innerText(), "Upper A");
    await p.waitForTimeout(1500); await sak(p, "2-ana"); assert.equal(await p.locator("#vitrin canvas").count(), 1);
    await p.locator("[data-a=basla]").click(); await p.locator("#gkg0").fill("40"); await p.locator("[data-a=tikj]").first().click();
    assert.ok(await p.evaluate(() => window.yerli.sonBildirim > Date.now() + 60000), "dinlenme bildirimi");
    await p.locator("[data-a=dinkapat]").click(); assert.equal(await p.evaluate(() => window.yerli.sonBildirim), 0);
    await p.waitForTimeout(600);
    /* tarayıcı belleği silinse bile kayıt dosyadan döner */
    const once = await S(p); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.locator(".vit").waitFor(); assert.deepEqual(await S(p), once);
    await p.locator("[data-a=basla]").click(); await p.locator("[data-a=liste]").click(); await p.locator("[data-a=bitir]").click(); await p.locator("#dlg .btn").click();
    await ayar(p); await sak(p, "3-ayar");
    const d = p.waitForEvent("download"); await p.locator("[data-a=yedek]").click(); yedek = readFileSync(await (await d).path(), "utf8");
    assert.deepEqual(JSON.parse(yedek).veri.antrenman, once.antrenman);
    for (const x of ["gizli", "saglik"]) { await p.locator(`[data-a=${x}]`).click(); await sak(p, "4-" + x); await p.locator("#dlg [data-a=ayar]").click(); }
    for (const kotu of ["{", "[]", '{"uygulama":"antrenman-defteri","surum":1,"veri":{"program":{"a":{"ad":"x","hareketler":[{"ad":5}]}}}}', '{"uygulama":"antrenman-defteri","surum":2,"veri":{}}']) { await yukle(p, kotu); await p.locator("#tost", { hasText: "Kayıtların değişmedi" }).waitFor(); await p.evaluate(() => { document.querySelector("#tost").hidden = true; }); }
    assert.deepEqual(await S(p), once);
    await p.locator("[data-a=silsor]").click(); await p.locator("[data-a=silhepsi]").click(); await p.locator("[data-a=hazirpr]").waitFor(); await p.waitForTimeout(700);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.locator("[data-a=hazirpr]").waitFor(); /* silinen geri gelmez */
    await yukle(p, yedek); await p.locator("#dlg h2").waitFor(); await sak(p, "5-yukle"); await p.locator("[data-a=yuklet]").click(); await p.locator("[data-a=basla]").waitFor(); assert.deepEqual(await S(p), once);
    assert.deepEqual(p.hata, []); assert.deepEqual(p.dis, []); console.log("kayıt, yedek, silme geçti");
  })(), (async () => {
    const p = await sayfa({ viewport: { width: 375, height: 667 }, colorScheme: "dark" }); await p.waitForTimeout(500); await sak(p, "6-kucuk");
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
    await p.locator("[data-a=gunekle]").click(); await p.locator("#tek").fill("Pazartesi"); await p.locator("#dlg .btn").click(); assert.equal(await p.locator("h1").innerText(), "Pazartesi");
    assert.deepEqual(p.hata, []); assert.deepEqual(p.dis, []); console.log("boş başlangıç geçti");
  })()]);
} finally { await b.close(); srv.close(); }
