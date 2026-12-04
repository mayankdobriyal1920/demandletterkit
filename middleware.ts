// middleware.ts — Rate limiting, security headers, and request logging
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { rateLimit, getClientIdentifier, rateLimiters } from "@/lib/rate-limit";

const RATE_LIMIT_ROUTES: Record<string, (id: string) => ReturnType<typeof rateLimit>> = {
  "/api/v1/letters/preview": rateLimiters.preview,
  "/api/v1/letters/export": rateLimiters.export,
  "/api/v1/checkout": rateLimiters.checkout,
  "/api/v1/contact": rateLimiters.contact,
  "/api/v1/auth": rateLimiters.auth,
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  // Add security headers to all responses
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  // Rate limiting for API routes
  const limiter = RATE_LIMIT_ROUTES[pathname];
  if (limiter) {
    const identifier = await getClientIdentifier();
    const result = await limiter(identifier);

    response.headers.set("X-RateLimit-Limit", String(result.limit));
    response.headers.set("X-RateLimit-Remaining", String(result.remaining));
    response.headers.set("X-RateLimit-Reset", String(result.reset));

    if (!result.success) {
      response.headers.set("Retry-After", String(result.retryAfter ?? 60));
      return new NextResponse(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(result.retryAfter ?? 60),
            ...Object.fromEntries(response.headers.entries()),
          },
        }
      );
    }
  }

  // CSRF protection: state-changing requests must include an Origin header
  // that matches the request host. Same-origin navigation (no Origin) is
  // allowed; cross-origin state changes are rejected.
  const stateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(
    request.method
  );
  const isApiRoute = pathname.startsWith("/api/");
  if (stateChanging && isApiRoute) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin) {
      try {
        const originUrl = new URL(origin);
        const expectedOrigin =
          originUrl.protocol === "https:"
            ? `https://${host}`
            : `http://${host}`;
        if (originUrl.origin !== expectedOrigin) {
          return new NextResponse(
            JSON.stringify({ error: "Cross-origin request blocked." }),
            {
              status: 403,
              headers: { "Content-Type": "application/json" },
            }
          );
        }
      } catch {
        return new NextResponse(
          JSON.stringify({ error: "Invalid origin header." }),
          {
            status: 403,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
    }
  }

  // Request ID for correlation
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  response.headers.set("X-Request-ID", requestId);

  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    // Exclude static assets and health check
    "/((?!_next/static|_next/image|favicon.ico|health).*)",
  ],
};