/* ../Antrenman kaynağından www klasörünü kurar: her şey telefonda, internet gerekmez */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
const K = new URL("../../Antrenman/", import.meta.url), W = new URL("../www/", import.meta.url), M = new URL("../node_modules/", import.meta.url);
const oku = (a) => readFileSync(new URL(a, K), "utf8").replaceAll("\r\n", "\n");
const degis = (s, a, b) => { if (s.split(a).length !== 2) throw Error("Kaynakta bir kez beklenen metin: " + String(a).slice(0, 80)); return s.replace(a, () => b); };
rmSync(W, { recursive: true, force: true }); mkdirSync(new URL("lib/", W), { recursive: true });

let h = oku("index.html");
const bas = h.lastIndexOf("<script>"), son = h.lastIndexOf("</script>");
let js = h.slice(bas + 8, son); h = h.slice(0, bas) + '<script src="lib/yerli.js"></script>' + h.slice(son + 9);
js = js.replaceAll("Claude hesabınla giriş yaptığından emin ol. ", "");
h = h.replace(/<meta name="claude:search"[^>]*>\n/, "");
h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="lib/yazi.css">');
h = degis(h, '<script src="model.js"></script>', '<script>window.UC_BOYUT="lib/three.min.js"</script>\n<script src="model.js"></script>');
h = degis(h, "</title>", `</title>\n<meta http-equiv="Content-Security-Policy" content="default-src 'self' capacitor:; script-src 'self' capacitor: 'unsafe-inline'; style-src 'self' capacitor: 'unsafe-inline'; img-src 'self' capacitor: data: blob:; connect-src 'self' capacitor: blob: data:; object-src 'none'; base-uri 'none'">`);
h = degis(h, "</style>", "html{-webkit-touch-callout:none}body{-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}input{-webkit-user-select:text;user-select:text}\n</style>");
const model = degis(oku("model.js"), "İnternet bağlantını kontrol et.", "Uygulamayı kapatıp yeniden aç.");
writeFileSync(new URL("index.html", W), h); writeFileSync(new URL("app.js", W), js); writeFileSync(new URL("model.js", W), model);
for (const f of ["kurallar.js", "ornek.json"]) cpSync(new URL(f, K), new URL(f, W));
cpSync(new URL("sporcu/", K), new URL("sporcu/", W), { recursive: true, filter: (f) => !String(f).endsWith(".bin") });
cpSync(new URL("three/build/three.min.js", M), new URL("lib/three.min.js", W));

const U = { latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215", "latin-ext": "U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F" };
let css = "";
for (const [p, ad, kal] of [["barlow", "Barlow", [400, 500, 600]], ["barlow-condensed", "Barlow Condensed", [600, 700]]]) for (const w of kal) for (const a in U) {
  const f = `${p}-${a}-${w}-normal.woff2`; cpSync(new URL(`@fontsource/${p}/files/${f}`, M), new URL("lib/" + f, W));
  css += `@font-face{font-family:"${ad}";font-weight:${w};font-display:block;src:url(${f}) format("woff2");unicode-range:${U[a]}}\n`;
}
writeFileSync(new URL("lib/yazi.css", W), css);
await build({ entryPoints: [new URL("../kaynak/yerli.js", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1").replaceAll("%20", " ")], bundle: true, format: "iife", target: "safari16", outfile: new URL("lib/yerli.js", W).pathname.replace(/^\/([A-Z]:)/, "$1").replaceAll("%20", " "), logLevel: "warning" });
for (const f of ["index.html", "app.js", "model.js", "kurallar.js"]) if (/claude\.ai|Claude/.test(readFileSync(new URL(f, W), "utf8"))) throw Error("Mağaza sürümünde kalmaması gereken ad: " + f);
if (!existsSync(new URL("sporcu/govde.json", W))) throw Error("Sporcu dosyası eksik");
console.log("www hazır");
