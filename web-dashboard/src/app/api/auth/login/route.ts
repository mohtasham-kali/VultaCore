import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  extractClientIp,
  inspectAuthPayload,
  checkSlidingRateLimit,
  checkLoginBruteForce,
  recordLoginFailure,
  resetLoginFailures,
} from "@/lib/security";

export async function POST(request: NextRequest) {
  const ip = extractClientIp(request.headers);

  // 1. Per-IP burst rate limit: max 12 login calls / 2 minutes
  const rl = checkSlidingRateLimit(`login-burst:${ip}`, 12, 2 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Too many login requests. Please wait ${rl.retryAfter} seconds.`,
        retryAfter: rl.retryAfter,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rl.retryAfter),
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  // 2. WAF inspection against SQLi, XSS, null bytes, malformed email
  const validation = inspectAuthPayload(email, password);
  if (!validation.valid) {
    recordLoginFailure(ip, email || "invalid");
    return NextResponse.json(
      { error: validation.reason || "Invalid credentials format." },
      { status: 400 }
    );
  }

  // 3. Brute-Force Lockout check (IP + target email)
  const bruteCheck = checkLoginBruteForce(ip, email);
  if (!bruteCheck.allowed) {
    return NextResponse.json(
      {
        error: bruteCheck.message,
        locked: true,
        retryAfter: bruteCheck.retryAfter,
      },
      {
        status: 429,
        headers: { "Retry-After": String(bruteCheck.retryAfter) },
      }
    );
  }

  // 4. Authenticate via Supabase SSR client
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data?.session) {
      const failStatus = recordLoginFailure(ip, email);
      if (failStatus.locked) {
        return NextResponse.json(
          {
            error: `Too many failed login attempts. Access locked for ${Math.ceil(failStatus.retryAfter / 60)} minute(s).`,
            locked: true,
            retryAfter: failStatus.retryAfter,
          },
          {
            status: 429,
            headers: { "Retry-After": String(failStatus.retryAfter) },
          }
        );
      }

      const warning =
        failStatus.remainingAttempts <= 2
          ? ` (${failStatus.remainingAttempts} attempt${failStatus.remainingAttempts === 1 ? "" : "s"} remaining before temporary lockout)`
          : "";

      return NextResponse.json(
        {
          error: `Invalid login credentials.${warning}`,
          remainingAttempts: failStatus.remainingAttempts,
        },
        { status: 401 }
      );
    }

    // 5. Success -> clear brute-force counters for this IP & email
    resetLoginFailures(ip, email);

    return NextResponse.json({
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      },
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Authentication service unavailable." },
      { status: 500 }
    );
  }
}

