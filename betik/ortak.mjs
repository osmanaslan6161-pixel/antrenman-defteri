import { createReadStream, existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
export const W = new URL("../www/", import.meta.url);
const tip = { html: "text/html", js: "text/javascript", json: "application/json", webp: "image/webp", css: "text/css", woff2: "font/woff2" };
export const sun = (port) => new Promise((ok) => { const s = createServer((q, r) => { const u = new URL("." + (q.url === "/" ? "/index.html" : q.url.split("?")[0]), W); if (!existsSync(u)) return r.writeHead(404).end(); r.setHeader("content-type", tip[u.pathname.split(".").pop()] ?? "application/octet-stream"); createReadStream(u).pipe(r); }).listen(port, () => ok(s)); });
export const GPU = { args: ["--use-angle=d3d11", "--enable-gpu"] };
export const program = JSON.parse(readFileSync(new URL("ornek.json", W), "utf8"));
