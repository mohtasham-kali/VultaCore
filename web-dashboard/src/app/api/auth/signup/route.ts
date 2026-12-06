import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  extractClientIp,
  inspectAuthPayload,
  checkSlidingRateLimit,
} from "@/lib/security";

export async function POST(request: NextRequest) {
  const ip = extractClientIp(request.headers);

  // Strict signup rate limit: max 5 accounts created per 15 minutes per IP
  const rl = checkSlidingRateLimit(`signup:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Too many signup attempts. Please try again in ${Math.ceil(rl.retryAfter / 60)} minute(s).`,
        retryAfter: rl.retryAfter,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfter) },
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

  const validation = inspectAuthPayload(email, password);
  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.reason || "Invalid signup details." },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Could not create account." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      session: data.session
        ? {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          }
        : null,
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
          }
        : null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Signup service unavailable." },
      { status: 500 }
    );
  }
}

