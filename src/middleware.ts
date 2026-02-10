import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// In-memory sliding-window rate limiter
// ---------------------------------------------------------------------------
// In production, replace this with a Redis- or KV-backed store so it
// survives restarts and works across multiple instances.
// ---------------------------------------------------------------------------

const WINDOW_MS = 60_000; // 60-second window
const MAX_REQUESTS = 10; // max requests per window per IP
const CLEANUP_INTERVAL_MS = 120_000; // purge stale entries every 2 min

const requestLog = new Map<string, number[]>();
let lastCleanup = Date.now();

function cleanupStaleEntries() {
  const now = Date.now();
  // Probabilistic cleanup (5% chance) or time-based to avoid doing it on every request
  if (Math.random() > 0.05 && now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  
  lastCleanup = now;

  const cutoff = now - WINDOW_MS;
  for (const [ip, timestamps] of requestLog.entries()) {
    const recent = timestamps.filter((t) => t > cutoff);
    if (recent.length === 0) {
      requestLog.delete(ip);
    } else {
      requestLog.set(ip, recent);
    }
  }
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    request.ip ||
    "unknown"
  );
}

export function middleware(request: NextRequest) {
  // Only rate-limit the generate API endpoint
  if (!request.nextUrl.pathname.startsWith("/api/generate")) {
    return NextResponse.next();
  }

  // Only rate-limit POST requests
  if (request.method !== "POST") {
    return new NextResponse(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  cleanupStaleEntries();

  const ip = getClientIp(request);
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  const timestamps = requestLog.get(ip) || [];
  const recentTimestamps = timestamps.filter((t) => t > cutoff);

  if (recentTimestamps.length >= MAX_REQUESTS) {
    const oldestInWindow = recentTimestamps[0];
    const retryAfter = Math.ceil((oldestInWindow + WINDOW_MS - now) / 1000);

    return new NextResponse(
      JSON.stringify({
        error: "Too many requests. Please try again later.",
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(retryAfter),
        },
      }
    );
  }

  recentTimestamps.push(now);
  requestLog.set(ip, recentTimestamps);

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
