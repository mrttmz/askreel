// Usage: node tools/render.mjs <video folder> [stills]
// The folder holds index.html (window.DURATION, window.renderAt(t)) and optionally sound.mjs (default export: (t, i) => sample, reset per run).
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const dir = path.resolve(process.argv[2]);
const stills = process.argv[3] === "stills";
const FPS = 30, RATE = 44100;
async function open() {
  const browser = await chromium.launch({ channel: "chrome" });
  // Videos are drawn offline: nothing is loaded from the internet.
  const context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await context.route(/^(https?|wss?):/, (route) => route.abort());
  const page = await context.newPage();
  page.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href);
  await page.evaluate(() => document.fonts.ready);
  return { browser, page };
}
const WORKERS = stills ? 1 : 4;
const workers = await Promise.all(Array.from({ length: WORKERS }, open));
const { page } = workers[0];
const total = await page.evaluate(() => window.DURATION);

if (stills) {
  const out = path.join(dir, "stills");
  rmSync(out, { recursive: true, force: true }); mkdirSync(out);
  for (let i = 0; i < 24; i++) {
    await page.evaluate((t) => window.renderAt(t), (total * i) / 24);
    await page.screenshot({ path: path.join(out, `${String(i).padStart(2, "0")}.png`) });
  }
  spawnSync("ffmpeg", ["-y", "-v", "error", "-i", path.join(out, "%02d.png"), "-vf", "scale=270:-1,tile=8x3", "-frames:v", "1", path.join(dir, "stills.png")], { stdio: "inherit" });
  rmSync(out, { recursive: true });
} else {
  const wav = path.join(dir, "sound.wav"), sound = path.join(dir, "sound.mjs");
  if (existsSync(sound)) {
    // The sound code runs in its own process that can read only the studio folder and write nothing.
    const run = spawnSync(process.execPath, ["--permission", `--allow-fs-read=${path.join(import.meta.dirname, "sound.mjs")}`, `--allow-fs-read=${path.resolve(dir, "../..")}/*`, path.join(import.meta.dirname, "sound.mjs"), sound, String(total), String(RATE)], { maxBuffer: 1 << 28 });
    if (run.status !== 0) { console.error(String(run.stderr)); process.exit(1); }
    const n = Math.round(total * RATE), buf = Buffer.alloc(44);
    buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28);
    buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
    writeFileSync(wav, Buffer.concat([buf, run.stdout]));
  }
  const audio = existsSync(wav) ? ["-i", wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k"] : [];
  const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", ...audio,
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(dir, "video.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  // Each browser draws one frame of every group; the group is written in order.
  const frames = Math.round(total * FPS);
  for (let i = 0; i < frames; i += WORKERS) {
    const group = await Promise.all(workers.slice(0, frames - i).map(async (w, k) => {
      await w.page.evaluate((t) => window.renderAt(t), (i + k) / FPS);
      return w.page.screenshot({ type: "jpeg", quality: 95 });
    }));
    for (const frame of group) if (!ff.stdin.write(frame)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r));
}
await Promise.all(workers.map((w) => w.browser.close()));
console.log("done", total, "s");
