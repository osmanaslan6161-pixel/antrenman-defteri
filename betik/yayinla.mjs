/* Uygulamayı GitHub Pages'e gönderir (gh-pages dalı): node betik/yayinla.mjs */
import { execFileSync, execSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const K = fileURLToPath(new URL("..", import.meta.url)), D = mkdtempSync(join(tmpdir(), "yayin-"));
cpSync(join(K, "www"), D, { recursive: true }); writeFileSync(join(D, ".nojekyll"), "");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(K, "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png"), "-vf", "scale=180:180:flags=lanczos", join(D, "simge.png")]);
const h = readFileSync(join(D, "index.html"), "utf8"); if (!h.includes("</title>")) throw Error("başlık yok");
writeFileSync(join(D, "index.html"), h.replace("</title>", `</title><link rel="icon" href="simge.png"><link rel="apple-touch-icon" href="simge.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Antrenman"><meta name="robots" content="noindex">`));
const url = execSync("git remote get-url origin", { cwd: K }).toString().trim(), g = (...a) => execFileSync("git", ["-c", "user.name=Antrenman Defteri", "-c", "user.email=antrenman@users.noreply.github.com", "-c", "core.autocrlf=false", ...a], { cwd: D, stdio: ["ignore", "ignore", "inherit"] });
g("init", "-q", "-b", "gh-pages"); g("add", "-A"); g("commit", "-qm", "Yayın"); g("push", "-qf", url, "gh-pages");
rmSync(D, { recursive: true, force: true }); console.log("gönderildi");
