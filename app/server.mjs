// The AskReel panel: a local page with Claude Code working behind it. Start with `npm start`.
// It listens on this computer only, and every request needs the secret that the page receives when it loads.
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.ASKREEL_ROOT ?? path.join(HERE, "..");
const STUDIO = path.join(ROOT, "studio"), VIDEOS = path.join(STUDIO, "videos"), CONFIG = process.env.ASKREEL_CONFIG ?? path.join(homedir(), ".config", "askreel"), CHANNEL = path.join(STUDIO, "channel"), CLAUDE = process.env.ASKREEL_CLAUDE ?? "claude";
const SECRET = randomBytes(24).toString("hex"), PORT = Number(process.env.PORT ?? 4747);
const text = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");
const json = (file, fallback) => { try { return JSON.parse(text(file)); } catch { return fallback; } };
const videoDir = (name) => (/^[\w-]+$/.test(name ?? "") && existsSync(path.join(VIDEOS, name)) ? path.join(VIDEOS, name) : null);
const artFile = (name) => (/^[\w-]+$/.test(name ?? "") && existsSync(path.join(CHANNEL, `${name}.png`)) ? path.join(CHANNEL, `${name}.png`) : null);
const has = (command, flag) => spawnSync(command, [flag], { stdio: "ignore" }).status === 0;
const tools = { claude: has(CLAUDE, "--version"), ffmpeg: has("ffmpeg", "-version") };

// What Claude may do from the panel. Uploading, pushing and changing the tool itself are left to the person.
const ALLOWED = ["Read", "Glob", "Grep", "WebSearch", "WebFetch", "Agent", "Skill", "TodoWrite", "Bash(node tools/render.mjs *)", "Bash(node tools/art.mjs *)", "Bash(ffmpeg *)", "Bash(ffprobe *)"];
const DENIED = ["AskUserQuestion", "Bash(node tools/youtube.mjs *)", "Bash(git *)", "Edit(/app/**)", "Edit(/tools/**)", "Edit(/.claude/**)", "Edit(/CLAUDE.md)", "Edit(/package.json)", "Edit(/*.command)", "Edit(/.github/**)", "Read(~/.config/askreel/**)", "Read(~/.ssh/**)", "Read(//**/.env*)"];
const PANEL = `You are answering inside the AskReel panel, a web page. The person sees your text, not your tool calls. Write short, plain messages with simple Markdown.
The question tool does not exist here. When you need a choice, ask in one sentence and end the message with a fenced block marked "choices" that holds a JSON array of 2 to 4 short answers.
The panel shows studio/plan.json as a road map and the folders in studio/videos as cards, so keep plan.json current. Do not open files or videos for the person.
Save files with the Write and Edit tools and run one command at a time: combined shell commands are refused here.
You cannot upload, publish, fetch stats or push from here. When a video is ready, say that it can be published with the button on its card.`;

function state() {
  const uploads = json(path.join(STUDIO, "uploads.json"), {}), stats = {};
  const [head, ...lines] = text(path.join(STUDIO, "STATS.csv")).trim().split("\n").map((l) => l.split(","));
  for (const l of lines) stats[l[head.indexOf("video")]] = Object.fromEntries(head.map((h, i) => [h, l[i]]));
  const videos = existsSync(VIDEOS) ? readdirSync(VIDEOS).filter((n) => videoDir(n) && statSync(path.join(VIDEOS, n)).isDirectory()).sort().map((name) => {
    const dir = path.join(VIDEOS, name), file = path.join(dir, "video.mp4"), meta = json(path.join(dir, "publish.json"), null);
    return { name, meta, title: meta?.title ?? text(path.join(dir, "script.md")).match(/^# (?:\d+ )?(.+)/m)?.[1] ?? name, ready: existsSync(file) ? Math.round(statSync(file).mtimeMs) : 0, upload: uploads[name] ?? null, stats: stats[name] ?? null };
  }) : [];
  const art = existsSync(CHANNEL) ? readdirSync(CHANNEL).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)).filter(artFile).sort().map((name) => ({ name, at: Math.round(statSync(artFile(name)).mtimeMs) })) : [];
  return { art, chosen: json(path.join(CHANNEL, "chosen.json"), null)?.name ?? null, about: text(path.join(CHANNEL, "about.md")).trim(), profile: existsSync(path.join(STUDIO, "PROFILE.md")), plan: json(path.join(STUDIO, "plan.json"), null), videos, tools, canConnect: existsSync(path.join(CONFIG, "client.json")), channel: existsSync(path.join(CONFIG, "token.json")) ? json(path.join(STUDIO, "channel.json"), null)?.title ?? null : null, busy: !!running };
}

let running = null, signIn = null, session = json(path.join(STUDIO, "panel.json"), {}).session;
function remember(id) { session = id; mkdirSync(STUDIO, { recursive: true }); writeFileSync(path.join(STUDIO, "panel.json"), JSON.stringify({ session: id ?? null }) + "\n"); }

function chat(message, res) {
  const args = ["-p", "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits", "--permission-prompts", "none", "--setting-sources", "project", "--strict-mcp-config", "--no-chrome",
    "--append-system-prompt", PANEL, "--allowedTools", ALLOWED.join(","), "--disallowedTools", DENIED.join(","), ...(session ? ["--resume", session] : [])];
  const child = spawn(CLAUDE, args, { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] });
  running = child;
  res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" }); res.flushHeaders();
  const send = (o) => res.write(JSON.stringify(o) + "\n");
  let rest = "", errors = "", finished = false;
  const line = (raw) => {
    let e; try { e = JSON.parse(raw); } catch { return; }
    if (e.type === "system" && e.subtype === "init") remember(e.session_id);
    if (e.type === "assistant") for (const b of e.message?.content ?? []) {
      if (b.type === "text" && !e.parent_tool_use_id) send({ text: b.text });
      if (b.type === "tool_use") send({ step: stepOf(b) });
    }
    if (e.type === "result") { finished = true; if (e.is_error) send({ error: String(e.result ?? e.subtype) }); send({ done: true }); }
  };
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (d) => { const parts = (rest + d).split("\n"); rest = parts.pop(); parts.forEach(line); });
  child.stderr.on("data", (d) => { errors = (errors + d).slice(-600); });
  child.on("error", (e) => { errors = e.message; });
  child.on("close", () => {
    running = null; if (rest) line(rest);
    if (!finished) { if (child.stoppedByPerson) send({ stopped: true }); else { if (/No conversation found/i.test(errors)) remember(null); send({ error: errors.trim() || "Claude stopped unexpectedly." }); } }
    res.end();
  });
  child.stdin.on("error", () => {}); child.stdin.end(message);
}
// Turns a tool call into the stage the panel lights up.
export function stepOf({ name, input = {} }) {
  const all = JSON.stringify(input);
  if (name === "Agent" || name === "Task") return /reviewer/.test(input.subagent_type ?? "") ? "check" : "draw";
  if (/^Web/.test(name)) return "facts";
  if (name === "Bash") return "draw";
  if (/^(Write|Edit)$/.test(name)) return /script\.md/.test(all) ? "facts" : /videos/.test(all) ? "draw" : "note";
  return "read";
}

function tool(args, res) {
  const child = spawn(process.execPath, [path.join(ROOT, "tools", "youtube.mjs"), ...args], { cwd: ROOT });
  let out = ""; child.stdout.on("data", (d) => { out += d; }); child.stderr.on("data", (d) => { out += d; });
  child.on("close", (code) => reply(res, code === 0 ? 200 : 400, { message: out.trim() }));
}
// Google's own page handles the sign-in. A new attempt replaces one that was left open.
function connect(res) {
  signIn?.kill("SIGTERM");
  const child = spawn(process.execPath, [path.join(ROOT, "tools", "youtube.mjs"), "auth"], { cwd: ROOT }); signIn = child;
  let out = ""; child.stdout.on("data", (d) => { out += d; }); child.stderr.on("data", (d) => { out += d; });
  child.on("close", (code) => { if (signIn === child) signIn = null; reply(res, code === 0 ? 200 : 400, { message: code === null ? "" : out.trim().split("\n").pop() }); });
}
// Saves the key file that the person downloaded from Google. It stays outside the repo and is readable only by them.
function saveClient(raw, res) {
  let c; try { c = JSON.parse(raw).installed; } catch {}
  if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(c?.client_id ?? "") || typeof c.client_secret !== "string") return reply(res, 400, { message: "This is not the key file of a Desktop app. Create a client of the type Desktop app and download its JSON file." });
  const file = path.join(CONFIG, "client.json"), token = path.join(CONFIG, "token.json");
  if (json(file, null)?.installed?.client_id !== c.client_id) rmSync(token, { force: true });
  mkdirSync(CONFIG, { recursive: true, mode: 0o700 }); writeFileSync(file, JSON.stringify({ installed: c }), { mode: 0o600 }); chmodSync(file, 0o600);
  reply(res, 200, {});
}
// Shows a finished video in Finder or the file manager, ready to drag into another site.
function reveal(name, res) {
  const dir = videoDir(name), file = dir && path.join(dir, "video.mp4"); if (!file || !existsSync(file)) return reply(res, 400, { message: "Not found" });
  const [command, args] = process.platform === "darwin" ? ["open", ["-R", file]] : process.platform === "win32" ? ["explorer", [`/select,${file}`]] : ["xdg-open", [dir]];
  if (!process.env.NO_OPEN) spawn(command, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  reply(res, 200, {});
}
const reply = (res, status, body) => { res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(body)); };
async function body(req) { let s = ""; for await (const d of req) { s += d; if (s.length > 100000) throw new Error("Too long"); } return JSON.parse(s || "{}"); }

function media(req, res, name) {
  const dir = videoDir(name), file = dir && path.join(dir, "video.mp4");
  if (!file || !existsSync(file)) return reply(res, 404, { message: "Not found" });
  const size = statSync(file).size, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  const start = m ? (m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))) : 0, end = m && m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > end) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
  res.writeHead(m ? 206 : 200, { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": end - start + 1, ...(m && { "Content-Range": `bytes ${start}-${end}/${size}` }) });
  createReadStream(file, { start, end }).on("error", () => res.destroy()).pipe(res);
}

export const server = createServer(async (req, res) => {
  try {
    const { port } = server.address(), url = new URL(req.url, "http://localhost"), hosts = [`127.0.0.1:${port}`, `localhost:${port}`];
    res.setHeader("X-Content-Type-Options", "nosniff"); res.setHeader("Referrer-Policy", "no-referrer"); res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    // Refuse other websites, including ones that point their own name at this computer.
    if (!hosts.includes(req.headers.host) || (req.headers.origin && !hosts.some((h) => req.headers.origin === `http://${h}`))) return reply(res, 403, { message: "Forbidden" });
    if (req.method === "GET" && url.pathname === "/") {
      if (req.headers["sec-fetch-site"] === "cross-site" && req.headers["sec-fetch-dest"] !== "document") return reply(res, 403, { message: "Forbidden" });
      const nonce = randomBytes(16).toString("base64");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'` });
      return res.end(text(path.join(HERE, "index.html")).replaceAll("__NONCE__", nonce).replace("__SECRET__", SECRET));
    }
    if (req.method === "GET" && url.pathname.startsWith("/media/")) return url.searchParams.get("key") === SECRET ? media(req, res, url.pathname.slice(7)) : reply(res, 403, { message: "Forbidden" });
    if (req.method === "GET" && url.pathname.startsWith("/art/")) {
      const file = url.searchParams.get("key") === SECRET && artFile(url.pathname.slice(5)); if (!file) return reply(res, 404, { message: "Not found" });
      res.writeHead(200, { "Content-Type": "image/png" }); return res.end(readFileSync(file));
    }
    if (req.headers["x-studio-key"] !== SECRET) return reply(res, 403, { message: "Reload the page." });
    if (req.method === "GET" && url.pathname === "/api/state") return reply(res, 200, state());
    if (req.method !== "POST") return reply(res, 404, { message: "Not found" });
    const input = await body(req);
    if (url.pathname === "/api/stop") { if (running) { running.stoppedByPerson = true; running.kill("SIGTERM"); } return reply(res, 200, {}); }
    if (url.pathname === "/api/reveal") return reveal(input.name, res);
    if (url.pathname === "/api/client") return saveClient(input.text, res);
    if (running) return reply(res, 409, { message: "Claude is still working." });
    if (url.pathname === "/api/chat") return typeof input.message === "string" && input.message.trim() ? chat(input.message, res) : reply(res, 400, { message: "Empty message" });
    if (url.pathname === "/api/new") { remember(null); return reply(res, 200, {}); }
    if (url.pathname === "/api/avatar") { const file = /^profile-/.test(input.name) && artFile(input.name); if (!file) return reply(res, 400, { message: "Not found" }); copyFileSync(file, path.join(CHANNEL, "profile.png")); writeFileSync(path.join(CHANNEL, "chosen.json"), JSON.stringify({ name: input.name }) + "\n"); return reply(res, 200, {}); }
    if (url.pathname === "/api/connect") return existsSync(path.join(CONFIG, "client.json")) ? connect(res) : reply(res, 400, { message: "Follow docs/youtube-setup.md first." });
    if (url.pathname === "/api/stats") return tool(["stats"], res);
    if (url.pathname === "/api/disconnect") { signIn?.kill("SIGTERM"); return tool(["disconnect"], res); }
    if (url.pathname === "/api/publish") {
      const dir = videoDir(input.name), { title, description, madeForKids } = input;
      if (!dir || typeof title !== "string" || typeof description !== "string" || typeof madeForKids !== "boolean") return reply(res, 400, { message: "Fill in every field." });
      const how = ["private", "unlisted", "public"].includes(input.when) ? [`--${input.when}`] : ["--at", String(input.when)];
      writeFileSync(path.join(dir, "publish.json"), JSON.stringify({ ...json(path.join(dir, "publish.json"), {}), title, description, madeForKids }, null, 2) + "\n");
      return tool(["publish", dir, ...how], res);
    }
    reply(res, 404, { message: "Not found" });
  } catch (e) { if (!res.headersSent) reply(res, 400, { message: e.message }); else res.end(); }
});
server.on("error", (e) => { console.error(e.code === "EADDRINUSE" ? `Port ${PORT} is in use. The panel may already be open at http://127.0.0.1:${PORT}. To use another port: PORT=4848 npm start` : e.message); process.exit(1); });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { running?.kill("SIGTERM"); signIn?.kill("SIGTERM"); process.exit(0); });
spawn(process.execPath, [path.join(ROOT, "tools", "youtube.mjs"), "tidy"], { cwd: ROOT, stdio: "ignore" }).on("error", () => {});
server.listen(PORT, "127.0.0.1", () => {
  const address = `http://127.0.0.1:${server.address().port}`; console.log(`AskReel is open at ${address}\nPress Ctrl+C to close it.`);
  if (!process.env.NO_OPEN) spawn(process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open", [address], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
});
