import { execFileSync } from "node:child_process";
import fs from "node:fs";
import sharp from "sharp";
const dir = ".taste-skill";
fs.mkdirSync(dir, { recursive: true });
const bin = dir + (process.platform === "win32" ? "/render.exe" : "/render");
execFileSync("rustc", ["-O", "scripts/cube.rs", "-o", bin]);
for (let n = 2; n <= 7; n++) {
  execFileSync(bin, [String(n)]);
  const rgba = fs.readFileSync(dir + "/" + n + ".rgba");
  await sharp(rgba, { raw: { width: 1100, height: 1100, channels: 4 } })
    .trim()
    .resize(800)
    .webp({ quality: 95 })
    .toFile("public/cube" + n + ".webp");
}
