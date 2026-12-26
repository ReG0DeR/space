// Сервер «Кордону»: кімнати для гри з другом і код для іншого пристрою.
// Правила бою (bii/) це ті самі файли, що й на сторінці. Їх кладе pvp/sklasty.sh, руками тут не правити.
import "./bii/pravyla.js";
import "./bii/spilne.js";
import "./bii/kimnata.js";
import { ready, startUrl, returnUrl, googleUser } from "./google.js";
export { Hravets } from "./google.js";
const K = globalThis.KP, V = 1;

// сторінка гри, додаток (Capacitor) і власний комп'ютер. Чужа сторінка з копією гри сюди не ходить
const SVOI = [/^https:\/\/reg0der\.github\.io$/, /^https?:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/, /^capacitor:\/\/localhost$/];
const svii = (o) => !o || SVOI.some((r) => r.test(o));
const cors = (o) => ({ "access-control-allow-origin": o || "*", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type", vary: "origin" });
const LIT = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 літери без схожих

const PING = '{"t":"ping"}', PONG = '{"t":"pong"}';
// Одна кімната. У лобі спить: сокети живі, пам'ять ні, і це нічого не коштує. Під час бою не спить, бо цокає годинник
export class Room {
  constructor(ctx) {
    this.ctx = ctx; this.conns = new Map(); this.was = "";
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG)); } catch (e) { console.log("auto", e.message); }
    this.k = new K.Kimnata({ save: () => this.save(), log: (r) => console.log("бій", JSON.stringify(r)) });
    ctx.blockConcurrencyWhile(async () => {
      const z = await ctx.storage.get("lobi"); if (!z) return;
      this.was = JSON.stringify(z);
      const by = new Map(); for (const ws of ctx.getWebSockets()) { const a = ws.deserializeAttachment(); if (a && a.tok) by.set(a.tok, ws); }
      this.k.vidnova(z, z.m.map((q) => (q && by.has(q.tok) ? this.conn(by.get(q.tok)) : null)));
    });
  }
  conn(ws) { let c = this.conns.get(ws); if (!c) { c = { ws, n: 0, t: 0, send: (s) => ws.send(s), close: () => ws.close(1000, "bye") }; this.conns.set(ws, c); } return c; }
  save() {
    for (const q of this.k.m) if (q && q.conn) try { q.conn.ws.serializeAttachment({ tok: q.tok }); } catch {}
    if (this.k.ph === "play") return; // під час бою в сховище не пишемо: запис тримає вихідні повідомлення
    const z = this.k.zapys(), s = z ? JSON.stringify({ ...z, m: z.m.map((q) => q && { ...q, seen: 0 }) }) : "";
    if (s === this.key) return; this.key = s;
    const p = z ? this.ctx.storage.put("lobi", z) : this.ctx.storage.deleteAll();
    Promise.resolve(p).catch((e) => console.log("lobi", e.message));
    // порожня кімната прибирає за собою
    if (z) Promise.resolve(this.ctx.storage.setAlarm(Date.now() + 6 * 3600e3)).catch(() => {});
  }
  async alarm() { if (this.k.ph === "lobby" && !this.k.m.some((q) => q && q.conn)) { this.k.m = [null, null]; this.k.rah = [0, 0]; this.key = ""; await this.ctx.storage.deleteAll(); } else await this.ctx.storage.setAlarm(Date.now() + 6 * 3600e3); }
  async fetch(req) {
    if (req.headers.get("upgrade") !== "websocket") return new Response("ws", { status: 426 });
    this.k.code = new URL(req.url).pathname.split("/").pop();
    if (this.ctx.getWebSockets().length > 8) return new Response("full", { status: 429 });
    const [client, ws] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ws);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, data) {
    const c = this.conn(ws), t = Date.now();
    if (t - c.t > 1000) { c.t = t; c.n = 0; } if (++c.n > 90) return void ws.close(1008, "забагато");
    try { this.k.msg(c, data); } catch (e) { console.log("msg", e.stack); }
  }
  webSocketClose(ws) { try { ws.close(1000, "bye"); } catch {} this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) { const c = this.conns.get(ws); this.conns.delete(ws); if (c) this.k.close(c); }
}

// Скринька. Під кодом лежить гра на десять хвилин, береться один раз. Під відбитком адреси лежать промахи, щоб код не вгадували
const ZHYTTIA = 10 * 60e3, PROMAHIV = 10;
export class Skrynia {
  constructor(ctx) { this.s = ctx.storage; }
  async poklasty(v, ms) { if (await this.s.get("v")) return false; await this.s.put("v", { v, do: Date.now() + ms }); await this.s.setAlarm(Date.now() + ms); return true; }
  async vziaty() { const q = await this.s.get("v"); if (!q) return null; await this.s.deleteAll(); return q.do > Date.now() ? q.v : null; }
  async promah(add) { const now = Date.now(), L = ((await this.s.get("p")) || []).filter((t) => now - t < ZHYTTIA); if (add) { L.push(now); await this.s.put("p", L); await this.s.setAlarm(now + ZHYTTIA); } return L.length; }
  async alarm() { await this.s.deleteAll(); }
  async fetch(req) { const { op, v, ms } = await req.json(); return Response.json({ r: op === "put" ? await this.poklasty(v, ms) : op === "get" ? await this.vziaty() : await this.promah(op === "miss") }); }
}
const skrynia = async (env, name, op, v, ms) => (await (await env.SKRYNIA.get(env.SKRYNIA.idFromName(name)).fetch("https://s/", { method: "POST", body: JSON.stringify({ op, v, ms }) })).json()).r;

// збереження гри: рядки localStorage, що починаються на kordon
export function chysto(s) {
  if (!s || typeof s !== "object" || Array.isArray(s)) return null;
  const o = {}; let n = 0;
  for (const [k, v] of Object.entries(s)) { if (!/^kordon[\w-]{0,40}$/.test(k) || typeof v !== "string") continue; n += k.length + v.length; if (n > 60000 || Object.keys(o).length > 40) return null; o[k] = v; }
  return o;
}
const kod = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => LIT[b & 31]).join("");
const chystyiKod = (s) => { const v = String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return v.length === 8 && [...v].every((c) => LIT.includes(c)) ? v : ""; };
async function hto(req) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("kordon " + (req.headers.get("cf-connecting-ip") || "local"))); return [...new Uint8Array(h).slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join(""); }

export default {
  async fetch(req, env) {
    const { pathname: p } = new URL(req.url), o = req.headers.get("origin"), H = cors(o), json = (v, status = 200) => Response.json(v, { status, headers: { ...H, "cache-control": "no-store" } });
    if (p === "/api/health") return Response.json({ ok: true, game: "kordon", v: V, prot: K.PROT, r: K.ver, google: ready(env) }, { headers: { "access-control-allow-origin": "*", "cache-control": "no-store" } });
    const url = new URL(req.url);
    // до Google і назад браузер ходить сторінкою, не запитом, тому тут без перевірки сторінки
    if (p === "/api/google/start") { const u = startUrl(env, url.origin, url.searchParams.get("c")); return u ? Response.redirect(u, 302) : new Response("вхід через Google вимкнено", { status: 404 }); }
    if (p === "/api/google/back") return Response.redirect(returnUrl(url.searchParams.get("code")), 302);
    if (!svii(o)) return new Response("це не сторінка гри", { status: 403 });
    if (req.method === "OPTIONS") return new Response(null, { headers: H });
    const m = /^\/api\/room\/([A-Z0-9]{4})$/.exec(p);
    if (m) return req.headers.get("upgrade") === "websocket" ? env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req) : json({ ok: true });
    if (req.method === "POST" && p.startsWith("/api/gra/") && ready(env)) {
      if (+req.headers.get("content-length") > 70000) return json({ w: "velyke" }, 413);
      const b = await req.json().catch(() => null); if (!b) return json({ w: "json" }, 400);
      const hr = async (id, q) => { const r = await env.HRAVETS.get(env.HRAVETS.idFromName(id)).fetch("https://h/", { method: "POST", body: JSON.stringify(q) }); return [await r.json(), r.status]; };
      if (p === "/api/gra/vhid") { const id = await googleUser(env, url.origin, b.code, b.word); if (!id) return json({ w: "google" }, 401); const [v] = await hr(id, { op: "vhid" }); return json({ kl: id + "." + v.k, gra: v.gra }); }
      const m2 = /^([\w-]{24})\.([\w-]{32})$/.exec(b.kl || ""); if (!m2) return json({ w: "kliuch" }, 401);
      const op = { "/api/gra/vziaty": "vziaty", "/api/gra/poklasty": "poklasty", "/api/gra/vyity": "vyity" }[p]; if (!op) return json({ w: "op" }, 404);
      const save = op === "poklasty" ? chysto(b.save) : null; if (op === "poklasty" && (!save || !Object.keys(save).length)) return json({ w: "save" }, 400);
      const [v, st] = await hr(m2[1], { op, k: m2[2], save, ver: b.ver, syla: !!b.syla }); return json(v, st);
    }
    if (req.method === "POST" && p.startsWith("/api/kod/")) {
      if (+req.headers.get("content-length") > 70000) return json({ w: "velyke" }, 413);
      const b = await req.json().catch(() => null); if (!b) return json({ w: "json" }, 400);
      const who = "hto:" + (await hto(req));
      if (p === "/api/kod/novyi") {
        const save = chysto(b.save); if (!save || !Object.keys(save).length) return json({ w: "save" }, 400);
        if ((await skrynia(env, who + ":n", "miss")) > 20) return json({ w: "chasto" }, 429);
        for (let i = 0; i < 4; i++) { const k = kod(); if (await skrynia(env, "kod:" + k, "put", save, ZHYTTIA)) return json({ kod: k, ms: ZHYTTIA }); }
        return json({ w: "kod" }, 500);
      }
      if (p === "/api/kod/vziaty") {
        if ((await skrynia(env, who, "count")) >= PROMAHIV) return json({ w: "chasto" }, 429);
        const k = chystyiKod(b.kod), save = k ? await skrynia(env, "kod:" + k, "get") : null;
        if (!save) { await skrynia(env, who, "miss"); return json({ w: "nema" }, 404); }
        return json({ save });
      }
    }
    return new Response("Кордон", { status: p === "/" ? 200 : 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};
