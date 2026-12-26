// Вхід через Google, за зразком Squadfall (worker/src/google.js). Просимо лише `openid`: Google каже номер акаунта, ні пошти, ні імені.
// Поки в Worker нема секретів GOOGLE_CLIENT_ID і GOOGLE_CLIENT_SECRET, вхід вимкнено, і сторінка його не показує.
//   /api/google/start -> Google -> /api/google/back -> гра, одноразовий код після #; гра шле код разом зі словом, яке зробила перед дорогою
// Відбиток слова їде як nonce, тому закінчити вхід може лише той браузер, що його почав.
const AUTH = "https://accounts.google.com/o/oauth2/v2/auth", TOKEN = "https://oauth2.googleapis.com/token";
const STORINKA = "https://reg0der.github.io/space/kordon/"; // куди вертатись: лише сюди, чужу адресу не приймаємо
const CODE = /^[\w\/.~+-]{10,512}$/, back = (o) => o + "/api/google/back";
export const ready = (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const b64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sha = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
export const startUrl = (env, o, c) => (ready(env) && /^[\w-]{43}$/.test(c || "") ? AUTH + "?" + new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: back(o), response_type: "code", scope: "openid", state: c, nonce: c, prompt: "select_account" }) : null);
export const returnUrl = (code) => STORINKA + "#google=" + (CODE.test(code || "") ? encodeURIComponent(code) : "no");
export async function googleUser(env, o, code, word, now = Date.now()) {
  if (!ready(env) || !CODE.test(code || "") || !/^[\w-]{43,128}$/.test(word || "")) return null;
  try {
    const r = await fetch(env.GOOGLE_TOKEN_URL || TOKEN, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: back(o), grant_type: "authorization_code" }).toString() });
    if (!r.ok) return null;
    const t = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob((await r.json()).id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
    if (t.iss !== "https://accounts.google.com" && t.iss !== "accounts.google.com") return null;
    if (t.aud !== env.GOOGLE_CLIENT_ID || !(t.exp * 1000 > now) || t.nonce !== b64(await sha(word))) return null;
    return typeof t.sub === "string" && /^\d{5,255}$/.test(t.sub) ? b64((await sha("kordon google " + t.sub)).slice(0, 18)) : null;
  } catch { return null; }
}
// Гравець із входом: одна гра на всі його пристрої. Ключ пристрою, `гравець.секрет`, видаємо при вході; у сховищі лежить лише його відбиток
export class Hravets {
  constructor(ctx) { this.s = ctx.storage; }
  async fetch(req) {
    const b = await req.json(), s = this.s, g = (await s.get("gra")) || null, K = (await s.get("kliuchi")) || [];
    if (b.op === "vhid") { const k = b64(crypto.getRandomValues(new Uint8Array(24))); K.push({ h: b64(await sha(k)), t: Date.now() }); await s.put("kliuchi", K.slice(-12)); return Response.json({ k, gra: g }); }
    const h = b64(await sha(b.k || "")); if (!K.some((q) => q.h === h)) return Response.json({ w: "kliuch" }, { status: 401 });
    if (b.op === "vyity") { await s.put("kliuchi", K.filter((q) => q.h !== h)); return Response.json({ ok: 1 }); }
    if (b.op === "vziaty") return Response.json({ gra: g });
    // нову гру пишемо, лише якщо пристрій знав останню: інакше два телефони тихо затирали б один одного
    if (b.op === "poklasty") { if (g && b.ver !== g.ver && !b.syla) return Response.json({ w: "nova", gra: g }, { status: 409 }); const n = { ver: (g ? g.ver : 0) + 1, save: b.save, t: Date.now() }; await s.put("gra", n); return Response.json({ ver: n.ver }); }
    return Response.json({ w: "op" }, { status: 400 });
  }
}
