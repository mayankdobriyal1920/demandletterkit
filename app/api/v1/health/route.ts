import { NextResponse } from "next/server";

/**
 * Liveness probe for uptime monitoring and deploy smoke tests.
 * Intentionally exposes no dependency details or environment values.
 */
export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "demandletterkit-web",
      time: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
