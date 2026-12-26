import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

// A throwaway studio with a stand-in for Claude and for the YouTube tool.
const root = mkdtempSync(path.join(tmpdir(), "askreel-")), dir = path.join(root, "studio", "videos", "001-test");
mkdirSync(dir, { recursive: true }); mkdirSync(path.join(root, "tools")); writeFileSync(path.join(dir, "video.mp4"), "0123456789"); writeFileSync(path.join(root, "secret.txt"), "secret");
writeFileSync(path.join(root, "tools", "youtube.mjs"), "console.log(process.argv.slice(2).join(' '))");
writeFileSync(path.join(root, "claude"), `#!${process.execPath}
if (process.argv.includes("--version")) process.exit(0);
let s = ""; process.stdin.on("data", (d) => s += d).on("end", () => { const p = (o) => console.log(JSON.stringify(o));
p({ type: "system", subtype: "init", session_id: "abc" }); if (s === "wait") return setTimeout(() => {}, 60000);
p({ type: "assistant", message: { content: [{ type: "tool_use", name: "Agent", input: { subagent_type: "reviewer" } }, { type: "text", text: "You said " + s + (process.argv.includes("--resume") ? " again" : "") }] } }); p({ type: "result" }); });`, { mode: 0o755 });
Object.assign(process.env, { ASKREEL_ROOT: root, ASKREEL_CONFIG: path.join(root, "config"), ASKREEL_CLAUDE: path.join(root, "claude"), PORT: "0", NO_OPEN: "1" });
const { server } = await import("./server.mjs"); if (!server.listening) await new Promise((r) => server.once("listening", r));
after(() => server.close());
const { port, address } = server.address(), base = `http://127.0.0.1:${port}`, page = await (await fetch(base)).text(), key = /KEY="(\w+)"/.exec(page)[1];
const post = (url, data, headers = { "X-Studio-Key": key }) => fetch(base + url, { method: "POST", headers, body: JSON.stringify(data) });

test("only this computer and only the page can use it", async () => {
  assert.equal(address, "127.0.0.1");
  assert.equal((await fetch(`${base}/api/state`)).status, 403);
  assert.equal((await post("/api/chat", { message: "x" }, {})).status, 403);
  assert.equal((await post("/api/chat", { message: "x" }, { "X-Studio-Key": key, Origin: "https://evil.example" })).status, 403);
  const status = await new Promise((r) => request({ port, host: "127.0.0.1", headers: { Host: "evil.example" } }, (x) => { x.resume(); r(x.statusCode); }).end());
  assert.equal(status, 403);
});
test("media stays inside the videos folder and supports seeking", async () => {
  assert.equal((await fetch(`${base}/media/001-test`)).status, 403);
  for (const bad of ["..%2f..%2fsecret.txt", "%2e%2e%2fsecret.txt", "nope"]) assert.equal((await fetch(`${base}/media/${bad}?key=${key}`)).status >= 400, true);
  const r = await fetch(`${base}/media/001-test?key=${key}`, { headers: { Range: "bytes=2-4" } });
  assert.equal(r.status, 206); assert.equal(await r.text(), "234");
});
test("messages reach Claude and the conversation continues", async () => {
  const lines = async (m) => (await (await post("/api/chat", { message: m })).text()).trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(await lines("--help"), [{ step: "check" }, { text: "You said --help" }, { done: true }]);
  assert.equal((await lines("hi"))[1].text, "You said hi again");
});
test("a profile picture can be chosen, and nothing else can be read as one", async () => {
  mkdirSync(path.join(root, "studio", "channel")); writeFileSync(path.join(root, "studio", "channel", "profile-1.png"), "picture");
  assert.equal((await fetch(`${base}/art/..%2f..%2fsecret?key=${key}`)).status, 404); assert.equal((await fetch(`${base}/art/profile-1`)).status, 404);
  assert.equal(await (await fetch(`${base}/art/profile-1?key=${key}`)).text(), "picture");
  assert.equal((await post("/api/avatar", { name: "../profile-1" })).status, 400);
  assert.equal((await post("/api/avatar", { name: "profile-1" })).status, 200);
  assert.equal(readFileSync(path.join(root, "studio", "channel", "profile.png"), "utf8"), "picture");
});
test("one job at a time, and it can be stopped", async () => {
  const r = await post("/api/chat", { message: "wait" });
  assert.equal((await post("/api/publish", {})).status, 409);
  await new Promise((x) => setTimeout(x, 300)); await post("/api/stop", {});
  assert.match(await r.text(), /"stopped":true/);
});
test("the YouTube sign-in starts only after the setup and shows its last line", async () => {
  assert.equal((await post("/api/connect", {})).status, 400);
  const config = path.join(root, "config"), key = (id) => JSON.stringify({ installed: { client_id: `${id}.apps.googleusercontent.com`, client_secret: "s" } });
  for (const bad of ["no", "{}", JSON.stringify({ web: { client_id: "a.apps.googleusercontent.com", client_secret: "s" } })]) assert.equal((await post("/api/client", { text: bad })).status, 400);
  assert.equal((await post("/api/client", { text: key("a") })).status, 200);
  if (process.platform !== "win32") assert.equal(statSync(path.join(config, "client.json")).mode & 0o777, 0o600);
  writeFileSync(path.join(config, "token.json"), "{}");
  await post("/api/client", { text: key("a") }); assert.equal(existsSync(path.join(config, "token.json")), true);
  await post("/api/client", { text: key("b") }); assert.equal(existsSync(path.join(config, "token.json")), false);
  const r = await post("/api/connect", {}); assert.equal(r.status, 200); assert.equal((await r.json()).message, "auth");
});
test("only a finished video can be shown in the file manager", async () => {
  assert.equal((await post("/api/reveal", { name: "../.." })).status, 400);
  assert.equal((await post("/api/reveal", { name: "001-test" })).status, 200);
});
test("publishing needs every field and passes the chosen time", async () => {
  assert.equal((await post("/api/publish", { name: "../..", title: "a", description: "", madeForKids: false, when: "public" })).status, 400);
  const r = await post("/api/publish", { name: "001-test", title: "A", description: "B", madeForKids: false, when: "2030-01-01T00:00:00Z" });
  assert.match((await r.json()).message, /--at 2030-01-01T00:00:00Z$/);
  assert.equal(JSON.parse(readFileSync(path.join(dir, "publish.json"))).title, "A");
  const u = await post("/api/publish", { name: "001-test", title: "A", description: "B", madeForKids: false, when: "unlisted" }); assert.match((await u.json()).message, /--unlisted$/);
  assert.equal((await (await post("/api/disconnect", {})).json()).message, "disconnect");
});
