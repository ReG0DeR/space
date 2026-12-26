// Сервер «Кордону». Поки лише каже, що живий; кімнати додаються далі.
export class Room {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async fetch() { return new Response("not ready", { status: 501 }); }
}
export default {
  async fetch(req) {
    const { pathname } = new URL(req.url);
    if (pathname === "/api/health") return Response.json({ ok: true, game: "kordon", v: 0 }, { headers: { "access-control-allow-origin": "*" } });
    return new Response("Кордон", { status: pathname === "/" ? 200 : 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};
