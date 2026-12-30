import type { NextConfig } from "next";

const isExport = process.env.STATIC_EXPORT === 'true';
const isVercel = process.env.VERCEL === '1';

const nextConfig: NextConfig = {
  // 'export' generates a static /out folder, required for Tauri to load CSS/JS locally.
  // On Vercel, omit 'standalone' (leave undefined) so Vercel handles serverless function routing.
  // In self-hosted Node environments (Hostinger / Docker), use 'standalone'.
  output: isExport ? 'export' : (isVercel ? undefined : 'standalone'),
  // Tauri serves files from disk, trailing slashes ensure index.html routing works.
  // In server (standalone) mode, disable trailing slashes so API route handlers
  // are not 308-redirected before external webhooks can POST to them.
  trailingSlash: isExport ? true : false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  // Rewrites and security headers are active in server mode
  ...(isExport
    ? {}
    : {
      async headers() {
        const BASE = 'https://vultacore.techprogression.com';
        return [
          {
            source: '/:path*',
            headers: [
              { key: 'X-Frame-Options', value: 'DENY' },
              { key: 'X-Content-Type-Options', value: 'nosniff' },
              { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
              { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
              { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
              {
                key: 'Content-Security-Policy',
                value: [
                  "default-src 'self'",
                  "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.supabase.co https://*.getsafepay.com https://*.getsafepay.pk https://www.gstatic.com",
                  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                  "font-src 'self' https://fonts.gstatic.com data:",
                  "img-src 'self' data: blob: https: https://*.getsafepay.com https://*.getsafepay.pk",
                  "connect-src 'self' https: wss: ws: https://*.getsafepay.com https://*.getsafepay.pk",
                  "frame-src 'self' https://*.getsafepay.com https://*.getsafepay.pk",
                ].join('; '),
              },
            ],
          },
          // RFC 8288 Link header on the homepage — advertises llms.txt, Markdown alternate, MCP card, and sitemap to agents
          {
            source: '/',
            headers: [
              { key: 'Vary', value: 'Accept' },
              {
                key: 'Link',
                value: [
                  `<${BASE}/llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"`,
                  `<${BASE}/llms.txt>; rel="service-doc"; type="text/plain"`,
                  `<${BASE}/?format=md>; rel="alternate"; type="text/markdown"; title="Markdown"`,
                  `<${BASE}/.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"`,
                  `<${BASE}/.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"`,
                  `<${BASE}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
                ].join(', '),
              },
              // Content-Signal: declare how content may be used
              { key: 'Content-Signal', value: 'search=yes, ai-train=no, ai-input=yes' },
              { key: 'X-Content-Signal', value: 'search=yes, ai-train=no, ai-input=yes' },
            ],
          },
          {
            source: '/.well-known/mcp/server-card.json',
            headers: [
              { key: 'Access-Control-Allow-Origin', value: '*' },
              { key: 'Cache-Control', value: 'public, max-age=3600' },
            ],
          },
        ];
      },
      async rewrites() {
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
        return [
          // Markdown alternate — serve /api/markdown when ?format=md or Accept: text/markdown
          {
            source: '/',
            has: [{ type: 'query', key: 'format', value: 'md' }],
            destination: '/api/markdown',
          },
          {
            source: '/',
            has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
            destination: '/api/markdown',
          },
          {
            source: '/about',
            has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
            destination: '/api/markdown?path=/about',
          },
          {
            source: '/pricing',
            has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
            destination: '/api/markdown?path=/pricing',
          },
          {
            source: '/contact',
            has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
            destination: '/api/markdown?path=/contact',
          },
          {
            source: '/api/mcp/:path*',
            destination: '/api/mcp/:path*',
          },
          {
            source: '/api/:path*',
            destination: `${backendUrl}/api/:path*`,
          },
          {
            source: '/socket.io/:path*',
            destination: `${backendUrl}/socket.io/:path*`,
          },
        ];
      },
    }),
};

export default nextConfig;