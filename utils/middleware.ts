import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const RATE_LIMIT = 5; // requests
const INTERVAL = 60 * 1000; // 1 minute
const tokenBuckets: Map<string, { tokens: number; last: number }> = new Map();

export function middleware(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";

  const now = Date.now();
  const bucket = tokenBuckets.get(ip) || { tokens: RATE_LIMIT, last: now };

  const elapsed = now - bucket.last;
  bucket.tokens += elapsed * (RATE_LIMIT / INTERVAL);
  bucket.tokens = Math.min(bucket.tokens, RATE_LIMIT);
  bucket.last = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    tokenBuckets.set(ip, bucket);
    return NextResponse.next();
  }

  return new NextResponse(
    JSON.stringify({ error: "Too many requests. Try again later." }),
    {
      status: 429,
      headers: { "content-type": "application/json" },
    }
  );
}

export const config = {
  matcher: ["/api/query-bedrock"], // Limit this route
};
