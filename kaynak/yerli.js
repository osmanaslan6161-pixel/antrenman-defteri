/* iPhone tarafı: kalıcı kayıt, dinlenme bildirimi, titreşim, yedek. Uygulama bunu window.yerli üzerinden kullanır. */
import { App } from "@capacitor/app";
import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Share } from "@capacitor/share";

const ON = "ant.", NO = "antno", telefon = Capacitor.isNativePlatform();
const dosya = (i) => ({ path: `kayit-${i}.json`, directory: Directory.Data, encoding: Encoding.UTF8 });
const topla = () => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith(ON)).map((k) => [k, localStorage.getItem(k)]));

/* Kayıt iki dosyaya sırayla yazılır. Biri yarım kalırsa öbürü sağlam durur. */
let no = 0, zaman = 0, sira = Promise.resolve();
async function okuDosya(i) {
  try { const d = JSON.parse((await Filesystem.readFile(dosya(i))).data); return Number.isInteger(d.no) && d.veri && typeof d.veri === "object" ? d : null; } catch { return null; }
}
async function ac() {
  const l = (await Promise.all([okuDosya(0), okuDosya(1)])).filter(Boolean).sort((a, b) => b.no - a.no)[0];
  const yerel = +localStorage.getItem(NO) || 0;
  if (l && l.no > yerel) {
    Object.keys(topla()).forEach((k) => localStorage.removeItem(k));
    for (const k in l.veri) if (k.startsWith(ON)) localStorage.setItem(k, l.veri[k]);
    localStorage.setItem(NO, l.no);
  }
  no = Math.max(yerel, l?.no || 0);
  if (yerel > (l?.no || 0)) yaz();
}
function yazHemen() {
  clearTimeout(zaman); zaman = 0;
  const n = no, data = JSON.stringify({ no: n, veri: topla() });
  sira = sira.then(() => Filesystem.writeFile({ ...dosya(n % 2), data })).then(() => yerli.hata?.(false), () => yerli.hata?.(true));
  return sira;
}
function yaz() {
  no++; try { localStorage.setItem(NO, no); } catch {}
  clearTimeout(zaman); zaman = setTimeout(yazHemen, 250);
}

/* Dinlenme bitince telefon kilitliyken de haber ver */
let bildirimSira = Promise.resolve();
const BILDIRIM = 1;
function dinlen(bitis) {
  if (!telefon) { yerli.sonBildirim = bitis; return; }
  bildirimSira = bildirimSira.then(async () => {
    await LocalNotifications.cancel({ notifications: [{ id: BILDIRIM }] });
    if (bitis < Date.now() + 2000) return;
    let i = await LocalNotifications.checkPermissions();
    if (i.display.startsWith("prompt")) i = await LocalNotifications.requestPermissions();
    if (i.display !== "granted" || bitis < Date.now() + 1000) return;
    await LocalNotifications.schedule({ notifications: [{ id: BILDIRIM, title: "Dinlenme bitti", body: "Sıradaki sete geçebilirsin.", schedule: { at: new Date(bitis) } }] });
  }).catch(() => {});
}
const titre = (t) => { if (telefon) (t === "bitti" ? Haptics.notification({ type: NotificationType.Success }) : Haptics.impact({ style: ImpactStyle.Light })).catch(() => {}); };

/* Mavi girişte saat ve pil beyaz, diğer ekranlarda telefonun temasına uyar */
let koyu = null;
function cubuk() {
  const v = document.querySelector(".vit"), y = !!v && v.getBoundingClientRect().bottom > 40;
  if (y !== koyu && telefon) { koyu = y; SystemBars.setStyle({ style: y ? SystemBarsStyle.Dark : SystemBarsStyle.Default }).catch(() => {}); }
}
new MutationObserver(cubuk).observe(document.getElementById("ekran"), { childList: true });
addEventListener("scroll", cubuk, { passive: true });

async function yedekle(metin, ad) {
  if (telefon) {
    const { uri } = await Filesystem.writeFile({ path: ad, data: metin, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try { await Share.share({ title: ad, files: [uri] }); } catch (e) { if (!/cancel/i.test(e?.message || "")) throw e; }
  } else {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: "application/json" })); a.download = ad; a.click();
  }
}

const yerli = window.yerli = { yaz, yazHemen, dinlen, titre, yedekle, hata: null, sonBildirim: 0 };
App.addListener("pause", () => { if (zaman) yazHemen(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && zaman) yazHemen(); });
ac().catch(() => {}).finally(() => { const s = document.createElement("script"); s.src = "app.js"; document.body.append(s); });
