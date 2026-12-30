import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/providers/SettingsProvider";
import { AuthProvider } from "@/context/AuthContext";
import { Analytics } from "@vercel/analytics/next";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const BASE_URL = 'https://vultacore.techprogression.com';

// JSON-LD multi-type Schema.org structured data graph
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "VultaCore",
      legalName: "TechProgression",
      url: `${BASE_URL}/`,
      description:
        "TechProgression's unified developer and cybersecurity SaaS platform offering AI mini-bots, technical forums, real-time telemetry, and enterprise security tooling.",
      email: "support@techprogression.com",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/icon_master.png`,
      },
      sameAs: [
        "https://github.com/mohtasham-kali/VultaCore",
        "https://techprogression.com",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@techprogression.com",
        url: `${BASE_URL}/contact`,
        availableLanguage: ["English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: `${BASE_URL}/`,
      name: "VultaCore",
      description:
        "A unified developer and cybersecurity platform with AI bots, community forums, analytics, and enterprise security tooling.",
      publisher: { "@id": `${BASE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${BASE_URL}/forum/dev?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebPage",
      "@id": `${BASE_URL}/#webpage`,
      url: `${BASE_URL}/`,
      name: "VultaCore — Developer & Cybersecurity Platform",
      isPartOf: { "@id": `${BASE_URL}/#website` },
      about: { "@id": `${BASE_URL}/#organization` },
      description:
        "A unified ecosystem for developers and security researchers. AI-powered assistance, real-time analytics, community forums, and security tooling.",
      mainContentOfPage: {
        "@type": "WebPageElement",
        cssSelector: "main",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${BASE_URL}/#app`,
      name: "VultaCore",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows, macOS, Linux",
      url: `${BASE_URL}/download`,
      publisher: { "@id": `${BASE_URL}/#organization` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "VultaCore — Developer & Cybersecurity Platform",
    template: "%s | VultaCore",
  },
  description:
    "A unified ecosystem for developers and security researchers. AI-powered assistance, real-time analytics, community forums, and security tooling — all in one dashboard.",
  metadataBase: new URL(BASE_URL),
  alternates: {
    canonical: `${BASE_URL}/`,
  },
  openGraph: {
    type: "website",
    url: BASE_URL,
    title: "VultaCore — Developer & Cybersecurity Platform",
    description:
      "AI mini-bots, dev and cybersecurity forums, real-time analytics, and enterprise security tooling.",
    siteName: "VultaCore",
    images: [{ url: `${BASE_URL}/icon_master.png`, width: 1200, height: 630, alt: "VultaCore" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "VultaCore — Developer & Cybersecurity Platform",
    description:
      "AI-powered developer and security platform with forums, analytics, and AI bots.",
    images: [`${BASE_URL}/icon_master.png`],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  robots: {
    index: true,
    follow: true,
  },
};

import { NavigationEvents } from "@/components/NavigationEvents";
import { MaintenanceGuard } from "@/components/MaintenanceGuard";
import { Suspense } from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {/* MetaMask noise suppression */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // Total suppression of MetaMask extension noise
                const suppress = (msg) => msg && typeof msg === 'string' && (msg.includes('MetaMask') || msg.includes('nkbihfbeogaeaoehlefnkodbefgpgknn'));
                
                const _error = console.error;
                console.error = function(...args) {
                  if (suppress(args[0]) || suppress(args[1])) return;
                  _error.apply(console, args);
                };

                const _warn = console.warn;
                console.warn = function(...args) {
                  if (suppress(args[0]) || suppress(args[1])) return;
                  _warn.apply(console, args);
                };

                window.addEventListener('unhandledrejection', (event) => {
                  const reason = event.reason;
                  if (reason && (suppress(reason.message) || suppress(reason.stack) || suppress(reason))) {
                    event.stopImmediatePropagation();
                    event.preventDefault();
                  }
                }, true);

                window.addEventListener('error', (event) => {
                  if (suppress(event.message) || suppress(event.filename)) {
                    event.stopImmediatePropagation();
                    event.preventDefault();
                  }
                }, true);
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* WebMCP in-browser tool registration across navigator.modelContext, document.modelContext & window.toolManager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined' || window.__vultacoreWebMcpInit) return;
                window.__vultacoreWebMcpInit = true;

                var tools = [
                  {
                    name: 'vultacore_search_forum',
                    title: 'Search VultaCore Forum',
                    description: 'Search the VultaCore developer or cybersecurity forum for posts, questions, and discussions.',
                    inputSchema: {
                      type: 'object',
                      properties: {
                        query: { type: 'string', description: 'Search query' },
                        forum: { type: 'string', enum: ['dev', 'cyber'], description: 'Which forum to search' }
                      },
                      required: ['query']
                    },
                    execute: async function(input) {
                      var q = (input && input.query) ? String(input.query) : '';
                      var f = (input && input.forum === 'cyber') ? 'cyber' : 'dev';
                      window.location.href = '/forum/' + f + '?q=' + encodeURIComponent(q);
                      return { content: [{ type: 'text', text: 'Navigating to /forum/' + f + '?q=' + encodeURIComponent(q) }] };
                    }
                  },
                  {
                    name: 'vultacore_health',
                    title: 'Platform Health Check',
                    description: 'Check the live health and readiness of all VultaCore services (backend, dashboard, AI engine).',
                    inputSchema: { type: 'object', properties: {} },
                    execute: async function() {
                      var r = await fetch('/health');
                      var data = await r.json();
                      return { content: [{ type: 'text', text: JSON.stringify(data) }] };
                    }
                  },
                  {
                    name: 'vultacore_pricing',
                    title: 'Inspect VultaCore Subscription Plans',
                    description: 'Fetch published VultaCore subscription tiers, prices, and entitlements.',
                    inputSchema: { type: 'object', properties: {} },
                    execute: async function() {
                      var r = await fetch('/api/plans/published');
                      var data = await r.json();
                      return { content: [{ type: 'text', text: JSON.stringify(data) }] };
                    }
                  }
                ];

                function registerAll() {
                  var targets = [];
                  if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
                    targets.push({ kind: 'modelContext', api: navigator.modelContext });
                  }
                  if (typeof document !== 'undefined' && document.modelContext && typeof document.modelContext.registerTool === 'function' &&
                      (!navigator.modelContext || document.modelContext !== navigator.modelContext)) {
                    targets.push({ kind: 'modelContext', api: document.modelContext });
                  }
                  if (window.toolManager && typeof window.toolManager.registerTool === 'function') {
                    targets.push({ kind: 'toolManager', api: window.toolManager });
                  }

                  targets.forEach(function(target) {
                    tools.forEach(function(t) {
                      try {
                        if (target.kind === 'toolManager') {
                          target.api.registerTool({
                            name: t.name,
                            naturalLanguageProperties: {
                              title: t.title,
                              description: t.description,
                              inputSchema: t.inputSchema
                            },
                            execute: t.execute
                          });
                        } else {
                          target.api.registerTool(t);
                        }
                      } catch (_) {}
                    });
                  });
                }

                registerAll();
                if (typeof document !== 'undefined' && document.readyState === 'loading') {
                  document.addEventListener('DOMContentLoaded', registerAll, { once: true });
                }
              })();
            `,
          }}
        />
        <AuthProvider>
          <SettingsProvider>
            <Suspense fallback={null}>
              <NavigationEvents />
            </Suspense>
            <Suspense fallback={null}>
              <MaintenanceGuard />
            </Suspense>
            {children}
            <Analytics />
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

