import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import {
  extractClientIp,
  inspectEdgeRequest,
  checkSlidingRateLimit,
} from '@/lib/security'

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const search = request.nextUrl.search || '';
  const ip = extractClientIp(request.headers);
  const userAgent = request.headers.get('user-agent') || '';

  // 1. Edge WAF check (blocks scanner bots, path probes, SQLi, XSS, traversal)
  const waf = inspectEdgeRequest({ ip, pathname, search, userAgent });
  if (!waf.allowed) {
    return NextResponse.json(
      {
        statusCode: waf.status || 403,
        error: 'Forbidden',
        message: `Request blocked by VultaCore Firewall: ${waf.reason}`,
      },
      {
        status: waf.status || 403,
        headers: waf.retryAfter ? { 'Retry-After': String(waf.retryAfter) } : undefined,
      }
    );
  }

  // 2. Edge Rate Limiting (stricter on /api/auth and /auth POST)
  const isAuthTarget =
    pathname.startsWith('/api/auth') || (pathname.startsWith('/auth') && request.method === 'POST');
  const limit = isAuthTarget ? 20 : pathname.startsWith('/api') ? 120 : 240;
  const windowMs = isAuthTarget ? 5 * 60 * 1000 : 60 * 1000;
  const rl = checkSlidingRateLimit(`edge:${isAuthTarget ? 'auth' : 'web'}:${ip}`, limit, windowMs);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        statusCode: 429,
        error: 'Too Many Requests',
        message: `Too many requests. Please try again in ${rl.retryAfter} seconds.`,
        retryAfter: rl.retryAfter,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rl.retryAfter),
          'X-RateLimit-Limit': String(rl.limit),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  // Markdown Content Negotiation for AI Agents (Accept: text/markdown or ?format=md)
  const acceptHeader = (request.headers.get('accept') || '').toLowerCase();
  const formatParam = request.nextUrl.searchParams.get('format');
  const markdownEligiblePaths = new Set([
    '/',
    '/about',
    '/pricing',
    '/contact',
    '/enterprise-contact',
    '/download',
    '/terms',
    '/privacy',
    '/refund',
  ]);
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    markdownEligiblePaths.has(pathname) &&
    (acceptHeader.includes('text/markdown') || formatParam === 'md')
  ) {
    const mdUrl = request.nextUrl.clone();
    mdUrl.pathname = '/api/markdown';
    mdUrl.searchParams.set('format', 'md');
    mdUrl.searchParams.set('path', pathname);
    const mdRes = NextResponse.rewrite(mdUrl);
    mdRes.headers.set('Vary', 'Accept');
    mdRes.headers.set('Content-Signal', 'search=yes, ai-train=no, ai-input=yes');
    return mdRes;
  }

  // Skip Supabase session lookup on machine-readable agent discovery routes
  const isAgentDiscoveryRoute =
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt' ||
    pathname.startsWith('/.well-known/') ||
    pathname.startsWith('/api/markdown') ||
    pathname.startsWith('/api/mcp');

  if (isAgentDiscoveryRoute) {
    const discoveryRes = NextResponse.next({ request });
    discoveryRes.headers.set('X-Content-Type-Options', 'nosniff');
    return discoveryRes;
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const DEFAULT_SUPABASE_URL = 'https://izimqwjupqzcogrtyuik.supabase.co';
  const DEFAULT_SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aW1xd2p1cHF6Y29ncnR5dWlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NDAzMDYsImV4cCI6MjA5MTQxNjMwNn0.iYPKYStQvwtMYSERgjhomgwFuVQVnFHt1ksn0E-vhQY';

  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const supabaseUrl = envUrl && !envUrl.includes('placeholder') ? envUrl : DEFAULT_SUPABASE_URL;
  const supabaseKey = envKey && !envKey.includes('placeholder') ? envKey : DEFAULT_SUPABASE_ANON_KEY;

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAdminPage = request.nextUrl.pathname.startsWith('/admin');

  // Enforce server-side route protection for admin panel
  if (isAdminPage) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/auth';
      loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }

    const adminEmail = (process.env.ADMIN_EMAIL || 'mohtasham.siddiqui17@gmail.com').toLowerCase().trim();
    if ((user.email || '').toLowerCase().trim() !== adminEmail) {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = '/';
      return NextResponse.redirect(homeUrl);
    }
  }

  // Apply edge security headers
  supabaseResponse.headers.set('X-Content-Type-Options', 'nosniff');
  supabaseResponse.headers.set('X-XSS-Protection', '1; mode=block');
  supabaseResponse.headers.set('X-RateLimit-Limit', String(rl.limit));
  supabaseResponse.headers.set('X-RateLimit-Remaining', String(rl.remaining));

  if (pathname === '/') {
    const BASE = 'https://vultacore.techprogression.com';
    supabaseResponse.headers.set('Vary', 'Accept');
    supabaseResponse.headers.set('Content-Signal', 'search=yes, ai-train=no, ai-input=yes');
    supabaseResponse.headers.set(
      'Link',
      [
        `<${BASE}/llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"`,
        `<${BASE}/llms.txt>; rel="service-doc"; type="text/plain"`,
        `<${BASE}/?format=md>; rel="alternate"; type="text/markdown"; title="Markdown"`,
        `<${BASE}/.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"`,
        `<${BASE}/.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"`,
        `<${BASE}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
      ].join(', '),
    );
  }

  // Only emit debug headers in development environment
  if (process.env.NODE_ENV === 'development') {
    supabaseResponse.headers.set('X-Vultacore-User', user ? 'detected' : 'none');
  }

  return supabaseResponse
}
