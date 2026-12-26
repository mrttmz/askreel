// YouTube upload and stats, using only Node.
//   node tools/youtube.mjs auth                                   sign in once in the browser
//   node tools/youtube.mjs whoami                                 show the connected channel
//   node tools/youtube.mjs publish <video folder> --at <ISO time> upload now, YouTube makes it public at that time
//   node tools/youtube.mjs publish <video folder> --public|--unlisted|--private
//   node tools/youtube.mjs stats                                  print the numbers and append them to studio/STATS.csv
//   node tools/youtube.mjs disconnect                             end the access and delete what came from YouTube
//   node tools/youtube.mjs tidy                                   delete numbers that were not confirmed for 30 days
// Credentials live in ~/.config/askreel, never in a repo.
import { createHash, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CONFIG = process.env.ASKREEL_CONFIG ?? path.join(homedir(), ".config", "askreel"), CLIENT = path.join(CONFIG, "client.json"), TOKEN = path.join(CONFIG, "token.json");
const STUDIO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "studio");
const CHANNEL = path.join(STUDIO, "channel.json"), UPLOADS = path.join(STUDIO, "uploads.json"), STATS = path.join(STUDIO, "STATS.csv"), RESULTS = path.join(STUDIO, "RESULTS.csv");
const SCOPES = ["youtube.upload", "youtube.readonly", "yt-analytics.readonly"].map((s) => `https://www.googleapis.com/auth/${s}`);
const API = "https://www.googleapis.com/youtube/v3";
const stop = (message) => { console.error(message); process.exit(1); };
const read = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback);
const client = () => { const j = read(CLIENT); if (!j) stop(`Missing ${CLIENT}. Follow docs/youtube-setup.md first.`); const c = j.installed; if (!c) stop("client.json must be for a Desktop app."); return c; };
const save = (token) => { mkdirSync(CONFIG, { recursive: true, mode: 0o700 }); writeFileSync(TOKEN, JSON.stringify(token), { mode: 0o600 }); chmodSync(TOKEN, 0o600); };

async function tokenRequest(params) {
  const c = client();
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: c.client_id, client_secret: c.client_secret, ...params }) });
  const body = await res.json();
  if (!res.ok) stop(body.error === "invalid_grant" ? "The YouTube sign-in has expired. Run: node tools/youtube.mjs auth" : `Google sign-in failed: ${body.error} ${body.error_description ?? ""}`);
  return body;
}
let access;
async function call(url, options = {}) {
  if (!access) { const t = read(TOKEN); if (!t) stop("Not signed in. Run: node tools/youtube.mjs auth"); access = (await tokenRequest({ grant_type: "refresh_token", refresh_token: t.refresh_token })).access_token; }
  const res = await fetch(url, { ...options, headers: { Authorization: `Bearer ${access}`, ...options.headers } });
  if (!res.ok) { const text = await res.text(); let reason = text.slice(0, 300); try { const e = JSON.parse(text).error; reason = `${e.errors?.[0]?.reason ?? ""} ${e.message}`; } catch {} throw new Error(`YouTube said ${res.status}: ${reason}`); }
  return res;
}
const get = async (url) => (await call(url)).json();
async function myChannel() { const c = (await get(`${API}/channels?part=snippet,statistics&mine=true`)).items?.[0]; if (!c) stop("This Google sign-in has no YouTube channel."); return c; }
async function checkedChannel() {
  const mine = await myChannel(), want = read(CHANNEL);
  if (!want) stop("studio/channel.json is missing. Run auth first.");
  if (mine.id !== want.id) stop(`Wrong channel: signed in to "${mine.snippet.title}", expected "${want.title}". Run auth again and choose the right one.`);
  writeFileSync(CHANNEL, JSON.stringify({ id: mine.id, title: mine.snippet.title, checked: new Date().toISOString() }, null, 2) + "\n");
  return mine;
}
// YouTube's rules: stored numbers must be confirmed every 30 days, or deleted.
function forgetNumbers() { rmSync(STATS, { force: true }); if (existsSync(RESULTS)) writeFileSync(RESULTS, readFileSync(RESULTS, "utf8").split("\n")[0] + "\n"); }
function tidy() {
  if (!existsSync(STATS)) return;
  const checked = new Date(read(CHANNEL)?.checked ?? statSync(STATS).mtime).getTime();
  if (!(Date.now() - checked < 30 * 86400000)) { forgetNumbers(); console.log("Deleted YouTube numbers that were not confirmed for 30 days."); }
}
async function disconnect() {
  const token = read(TOKEN)?.refresh_token; let ended = !token;
  if (token) try { const res = await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", body: new URLSearchParams({ token }) }); ended = res.ok || (await res.json()).error === "invalid_token"; } catch {}
  rmSync(TOKEN, { force: true }); rmSync(CHANNEL, { force: true }); forgetNumbers();
  const uploads = read(UPLOADS); if (uploads) writeFileSync(UPLOADS, JSON.stringify(Object.fromEntries(Object.entries(uploads).map(([n, { id, ...own }]) => [n, own])), null, 2) + "\n");
  if (!ended) stop("The data here is deleted, but Google could not be reached. Remove the app at https://myaccount.google.com/connections too.");
  console.log("Disconnected. Your videos stay on YouTube.");
}

async function auth() {
  const c = client(), verifier = randomBytes(48).toString("base64url"), state = randomBytes(16).toString("hex");
  const server = createServer(); await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const redirect_uri = `http://127.0.0.1:${server.address().port}`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: c.client_id, redirect_uri, response_type: "code", scope: SCOPES.join(" "), access_type: "offline", prompt: "consent select_account", state, code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url") })}`;
  console.log(`Sign in and choose your channel. If no browser opens, use this link:\n${url}`);
  spawn(process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open", [url], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  const code = await new Promise((resolve) => {
    const timer = setTimeout(() => stop("Timed out after 5 minutes."), 300000);
    server.on("request", (req, res) => {
      const q = new URL(req.url, redirect_uri).searchParams;
      if (q.get("state") !== state) { res.writeHead(404).end(); return; }
      res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.end(q.get("code") ? "Done. You can close this tab." : "Sign-in was cancelled."); clearTimeout(timer);
      if (q.get("code")) resolve(q.get("code")); else stop(`Sign-in was cancelled: ${q.get("error")}`);
    });
  });
  server.close(); server.closeAllConnections?.();
  const token = await tokenRequest({ grant_type: "authorization_code", code, redirect_uri, code_verifier: verifier });
  const missing = SCOPES.filter((s) => !token.scope?.split(" ").includes(s)); if (missing.length) stop(`Permission missing: ${missing.join(", ")}. Run auth again and tick every box.`);
  if (!token.refresh_token) stop("Google sent no long-lived token. Run auth again.");
  access = token.access_token; const mine = await myChannel(), want = read(CHANNEL);
  if (want && want.id !== mine.id) stop(`You chose "${mine.snippet.title}", but this studio belongs to "${want.title}". Nothing was saved. Run auth again.`);
  save({ refresh_token: token.refresh_token }); if (!want) writeFileSync(CHANNEL, JSON.stringify({ id: mine.id, title: mine.snippet.title, checked: new Date().toISOString() }, null, 2) + "\n");
  console.log(`Connected to ${mine.snippet.title}.`);
}

async function publish(dir, flag, when) {
  const name = path.basename(path.resolve(dir)), file = path.join(dir, "video.mp4"), meta = read(path.join(dir, "publish.json"));
  if (!existsSync(file)) stop(`Missing ${file}`); if (!meta) stop(`Missing ${path.join(dir, "publish.json")}`);
  if (!meta.title || meta.title.length > 100 || /[<>]/.test(meta.title + meta.description)) stop("The title must be 1-100 characters, and neither text may contain < or >.");
  if (typeof meta.madeForKids !== "boolean") stop("publish.json must say madeForKids: true or false.");
  const uploads = read(UPLOADS, {}); if (uploads[name]) stop(`${name} is already uploaded: https://youtube.com/shorts/${uploads[name].id}`);
  const status = { selfDeclaredMadeForKids: meta.madeForKids, privacyStatus: "private" };
  if (flag === "--public" || flag === "--unlisted") status.privacyStatus = flag.slice(2);
  else if (flag === "--at") { const d = new Date(when); if (!/(Z|[+-]\d\d:\d\d)$/.test(when ?? "") || !(d.getTime() > Date.now() + 600000)) stop("--at needs a time zone and must be at least 10 minutes ahead, like 2027-01-02T19:00:00+03:00"); status.publishAt = d.toISOString(); }
  else if (flag !== "--private") stop("Choose --at <time>, --public, --unlisted or --private.");
  const channel = await checkedChannel(), bytes = readFileSync(file);
  const start = await call("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST", headers: { "Content-Type": "application/json", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(bytes.length) }, body: JSON.stringify({ snippet: { title: meta.title, description: meta.description, tags: meta.tags, categoryId: meta.categoryId ?? "27", defaultLanguage: meta.language ?? "en" }, status }) });
  const video = await (await call(start.headers.get("location"), { method: "PUT", headers: { "Content-Type": "video/mp4" }, body: bytes })).json();
  uploads[name] = { id: video.id, title: meta.title, uploaded: new Date().toISOString(), publishAt: status.publishAt ?? null, visibility: flag.slice(2) };
  writeFileSync(UPLOADS, JSON.stringify(uploads, null, 2) + "\n");
  console.log(`Uploaded to ${channel.snippet.title}: https://youtube.com/shorts/${video.id}`);
  console.log(`Visibility: ${video.status?.privacyStatus}${video.status?.publishAt ? `, public at ${video.status.publishAt}` : ""}`);
}

async function stats() {
  const uploads = read(UPLOADS, {}), names = Object.keys(uploads).filter((n) => uploads[n].id); if (!names.length) stop("Nothing has been uploaded yet.");
  tidy();
  const channel = await checkedChannel(), today = new Date().toISOString().slice(0, 10), rows = [], gone = [];
  for (let i = 0; i < names.length; i += 50) {
    const part = names.slice(i, i + 50), ids = part.map((n) => uploads[n].id);
    const live = Object.fromEntries((await get(`${API}/videos?part=statistics,status&id=${ids}`)).items.map((v) => [v.id, v]));
    let deep = {}; try { const r = await get(`https://youtubeanalytics.googleapis.com/v2/reports?${new URLSearchParams({ ids: "channel==MINE", startDate: "2020-01-01", endDate: today, metrics: "averageViewPercentage,averageViewDuration,subscribersGained", dimensions: "video", filters: `video==${ids}` })}`); deep = Object.fromEntries((r.rows ?? []).map((x) => [x[0], x.slice(1)])); } catch (e) { console.error(`Detailed numbers are not available: ${e.message}`); }
    for (const n of part) { const v = live[uploads[n].id]; if (!v) { gone.push(n); continue; } const d = deep[uploads[n].id] ?? []; rows.push({ video: n, visibility: v.status.privacyStatus, views: v.statistics.viewCount ?? "", likes: v.statistics.likeCount ?? "", comments: v.statistics.commentCount ?? "", watched_percent: d[0] ?? "", watched_seconds: d[1] ?? "", new_subscribers: d[2] ?? "" }); }
  }
  if (!existsSync(STATS)) writeFileSync(STATS, "date,video,visibility,views,likes,comments,watched_percent,watched_seconds,new_subscribers\n");
  if (gone.length) { writeFileSync(STATS, readFileSync(STATS, "utf8").split("\n").filter((l) => !gone.includes(l.split(",")[1])).join("\n")); console.log(`No longer on YouTube, numbers deleted: ${gone.join(", ")}`); }
  appendFileSync(STATS, rows.map((r) => [today, ...Object.values(r)].join(",") + "\n").join(""));
  console.log(`${channel.snippet.title}: ${channel.statistics.subscriberCount} subscribers`); console.table(rows);
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === "auth") await auth();
  else if (command === "whoami") console.log((await checkedChannel()).snippet.title);
  else if (command === "publish" && args[0]) await publish(...args);
  else if (command === "stats") await stats();
  else if (command === "disconnect") await disconnect();
  else if (command === "tidy") tidy();
  else stop("Commands: auth, whoami, publish <folder> --at <time>|--public|--unlisted|--private, stats, disconnect, tidy");
} catch (e) { stop(e.message); }
