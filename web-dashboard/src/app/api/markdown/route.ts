import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = 'https://vultacore.techprogression.com';

const LINK_HEADER = [
  `<${BASE_URL}/llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"`,
  `<${BASE_URL}/llms.txt>; rel="service-doc"; type="text/plain"`,
  `<${BASE_URL}/?format=md>; rel="alternate"; type="text/markdown"; title="Markdown"`,
  `<${BASE_URL}/.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"`,
  `<${BASE_URL}/.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"`,
  `<${BASE_URL}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
].join(', ');

const PAGE_MARKDOWN: Record<string, string> = {
  '/': `# VultaCore

> A unified developer and cybersecurity platform combining AI-powered assistance, real-time analytics, community forums, and security tooling.

**URL:** ${BASE_URL}/  
**Organization:** TechProgression  
**Contact:** mailto:support@techprogression.com

## What is VultaCore?

VultaCore is a SaaS platform for developers and security researchers providing:

- **AI Mini-Bots** — Specialized AI assistants for general coding (Gemini Pro, Llama) and cybersecurity intelligence (Claude 3, Llama 3)
- **Developer Forum** — Technical Q&A with reputation points and rewards
- **Private Security Hub** — Vulnerability feeds, encrypted incident rooms, and AST threat intelligence
- **Real-Time Analytics** — Usage insights and visual telemetry dashboards
- **Desktop App** — Native Tauri desktop client for Windows, macOS, and Linux
- **Enterprise & Custom Plans** — Configurable feature entitlements, customer-specific quotas, SLA guarantees, and dedicated AI instances

## Key Pages

| Page | URL | Description |
|---|---|---|
| Home | ${BASE_URL}/ | Platform overview and navigation hub |
| About | ${BASE_URL}/about | Company, architecture, and platform overview |
| Contact | ${BASE_URL}/contact | General support, billing, and security contact details |
| Pricing | ${BASE_URL}/pricing | Free, Standard, Premium, and Custom Enterprise plans |
| Subscription | ${BASE_URL}/subscription | Manage subscriptions, upgrades, downgrades, and custom requests |
| Download | ${BASE_URL}/download | Desktop app installers |
| Dev Forum | ${BASE_URL}/forum/dev | Developer Q&A |
| Security Hub | ${BASE_URL}/forum/cyber | Cybersecurity intelligence and discussions |
| Terms of Service | ${BASE_URL}/terms | Legal terms and conditions |
| Privacy Policy | ${BASE_URL}/privacy | Data privacy and security disclosures |
| Refund Policy | ${BASE_URL}/refund | Billing & refund policy |

## Subscription Plans

- **Free (\$0)** — Community Forum Access, Basic AI Chat (5/day), Public Analytics, Standard Support
- **Standard (\$29/mo)** — All Free features plus Basic AI Chat (100/day), Gemini Pro AI, Personal Analytics, Priority Forum Support, API Access (5,000/day)
- **Premium (\$99/mo)** — All Standard features plus Private Security Hub, Advanced Threat Intelligence, Claude 3 & Llama 3 AI Engines, Unlimited API Calls
- **Enterprise (Custom)** — All Premium features plus administrator-configured SLA guarantees, dedicated private AI instance, white-label options, and 24/7 phone & Slack support

## Machine-Readable Discovery

- Sitemap: ${BASE_URL}/sitemap.xml
- robots.txt: ${BASE_URL}/robots.txt
- llms.txt: ${BASE_URL}/llms.txt
- MCP Server Card: ${BASE_URL}/.well-known/mcp/server-card.json
- MCP Endpoint: ${BASE_URL}/api/mcp
- Health: ${BASE_URL}/health

## Content Policy

Content-Signal: search=yes, ai-train=no, ai-input=yes
`,
  '/about': `# About VultaCore — TechProgression

> VultaCore is a unified developer and cybersecurity SaaS platform operated by TechProgression.

- **Canonical URL:** ${BASE_URL}/about
- **Contact:** mailto:support@techprogression.com
- **Security & Enterprise:** mailto:mohtisham@techprogression.com
- **Legal Links:** [Terms](${BASE_URL}/terms) · [Privacy](${BASE_URL}/privacy) · [Refund](${BASE_URL}/refund)
`,
  '/pricing': `# VultaCore Pricing Plans

- **Free (\$0/mo):** Community Forum, Public Analytics, Basic AI Chat (5/day), Standard Support.
- **Standard (\$29/mo):** Gemini Pro AI Engine, Personal Analytics, REST & WebSocket API Access (5,000/day), Basic AI Chat (100/day), Priority Forum Support.
- **Premium (\$99/mo):** Private Security Hub, Claude 3 & Llama 3 AI Engines, Advanced Threat Intelligence, Unlimited API Access.
- **Enterprise (Custom):** Custom administrator-approved features, dedicated AI instances, 99.9% SLA guarantees, white-label options, and 24/7 support.
`,
  '/contact': `# Contact VultaCore & TechProgression

- **General & Billing Support:** mailto:support@techprogression.com
- **Enterprise & Security:** mailto:mohtisham@techprogression.com
- **Enterprise Inquiry Portal:** ${BASE_URL}/enterprise-contact
`,
};

function buildMarkdownResponse(request: NextRequest, includeBody: boolean) {
  const { searchParams } = new URL(request.url);
  const accept = (request.headers.get('accept') || '').toLowerCase();
  const format = searchParams.get('format');
  const reqPath = searchParams.get('path') || '/';

  const wantsMarkdown =
    format === 'md' ||
    accept.includes('text/markdown') ||
    accept.includes('text/plain') ||
    accept.includes('*/*') ||
    accept === '';

  if (!wantsMarkdown) {
    return new NextResponse(null, {
      status: 406,
      statusText: 'Not Acceptable — use Accept: text/markdown or ?format=md',
      headers: {
        Vary: 'Accept',
      },
    });
  }

  const markdownBody = PAGE_MARKDOWN[reqPath] || PAGE_MARKDOWN['/'];
  const approxTokens = String(Math.ceil(markdownBody.length / 4));

  return new NextResponse(includeBody ? markdownBody : null, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'Vary': 'Accept',
      'Content-Signal': 'search=yes, ai-train=no, ai-input=yes',
      'X-Content-Signal': 'search=yes, ai-train=no, ai-input=yes',
      'x-markdown-tokens': approxTokens,
      'Link': LINK_HEADER,
    },
  });
}

export async function GET(request: NextRequest) {
  return buildMarkdownResponse(request, true);
}

export async function HEAD(request: NextRequest) {
  return buildMarkdownResponse(request, false);
}
