import { prisma } from "../../../lib/prisma";

export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  const info = {
    node: process.version,
    hasWebSocket: typeof globalThis.WebSocket,
    vars: {
      DATABASE_URL: !!process.env.DATABASE_URL,
      DIRECT_URL: !!process.env.DIRECT_URL,
      TELEGRAM_BOT_TOKEN: !!process.env.TELEGRAM_BOT_TOKEN,
      TELEGRAM_CHAT_ID: !!process.env.TELEGRAM_CHAT_ID,
      ADMIN_SESSION_SECRET: !!process.env.ADMIN_SESSION_SECRET,
    },
    urlStart: url.slice(0, 11),
    urlStartsWithQuote: url.startsWith('"'),
    urlHasPooler: url.includes("-pooler"),
  };

  try {
    const services = await prisma.service.count();
    return Response.json({ ok: true, services, ...info });
  } catch (e) {
    const err = e && typeof e === "object" ? e : {};
    const inner =
      err.error?.message ??
      (err.cause && typeof err.cause === "object" ? err.cause.message : null) ??
      null;

    return Response.json(
      {
        ok: false,
        message: err.message ?? String(e),
        code: err.code ?? null,
        inner,
        ...info,
      },
      { status: 500 }
    );
  }
}