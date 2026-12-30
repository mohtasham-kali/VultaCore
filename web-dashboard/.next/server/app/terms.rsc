1:"$Sreact.fragment"
8:I[3536,[],""]
:HL["/_next/static/media/22a5144ee8d83bca-s.p.woff2","font",{"crossOrigin":"","type":"font/woff2"}]
:HL["/_next/static/media/7d4881bb7e1bf84d-s.p.woff2","font",{"crossOrigin":"","type":"font/woff2"}]
:HL["/_next/static/css/15730e9f7c5c55ef.css","style"]
:HL["/_next/static/css/42fe152da672fde0.css","style"]
:HL["/_next/static/css/9038931003336d76.css","style"]
2:T932,{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://vultacore.techprogression.com/#organization","name":"VultaCore","legalName":"TechProgression","url":"https://vultacore.techprogression.com/","description":"TechProgression's unified developer and cybersecurity SaaS platform offering AI mini-bots, technical forums, real-time telemetry, and enterprise security tooling.","email":"support@techprogression.com","logo":{"@type":"ImageObject","url":"https://vultacore.techprogression.com/icon_master.png"},"sameAs":["https://github.com/mohtasham-kali/VultaCore","https://techprogression.com"],"contactPoint":{"@type":"ContactPoint","contactType":"customer support","email":"support@techprogression.com","url":"https://vultacore.techprogression.com/contact","availableLanguage":["English"]}},{"@type":"WebSite","@id":"https://vultacore.techprogression.com/#website","url":"https://vultacore.techprogression.com/","name":"VultaCore","description":"A unified developer and cybersecurity platform with AI bots, community forums, analytics, and enterprise security tooling.","publisher":{"@id":"https://vultacore.techprogression.com/#organization"},"potentialAction":{"@type":"SearchAction","target":{"@type":"EntryPoint","urlTemplate":"https://vultacore.techprogression.com/forum/dev?q={search_term_string}"},"query-input":"required name=search_term_string"}},{"@type":"WebPage","@id":"https://vultacore.techprogression.com/#webpage","url":"https://vultacore.techprogression.com/","name":"VultaCore — Developer & Cybersecurity Platform","isPartOf":{"@id":"https://vultacore.techprogression.com/#website"},"about":{"@id":"https://vultacore.techprogression.com/#organization"},"description":"A unified ecosystem for developers and security researchers. AI-powered assistance, real-time analytics, community forums, and security tooling.","mainContentOfPage":{"@type":"WebPageElement","cssSelector":"main"}},{"@type":"SoftwareApplication","@id":"https://vultacore.techprogression.com/#app","name":"VultaCore","applicationCategory":"DeveloperApplication","operatingSystem":"Windows, macOS, Linux","url":"https://vultacore.techprogression.com/download","publisher":{"@id":"https://vultacore.techprogression.com/#organization"},"offers":{"@type":"Offer","price":"0","priceCurrency":"USD","availability":"https://schema.org/InStock"}}]}3:T58f,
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
            0:{"P":null,"b":"gHNqRquINZl-ywAzBFJq0","p":"","c":["","terms"],"i":false,"f":[[["",{"children":["terms",{"children":["__PAGE__",{}]}]},"$undefined","$undefined",true],["",["$","$1","c",{"children":[[["$","link","0",{"rel":"stylesheet","href":"/_next/static/css/15730e9f7c5c55ef.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","1",{"rel":"stylesheet","href":"/_next/static/css/42fe152da672fde0.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","2",{"rel":"stylesheet","href":"/_next/static/css/9038931003336d76.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}]],["$","html",null,{"lang":"en","suppressHydrationWarning":true,"children":[["$","head",null,{"children":[["$","script",null,{"type":"application/ld+json","dangerouslySetInnerHTML":{"__html":"$2"}}],["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$3"}}]]}],"$L4"]}]]}],{"children":["terms","$L5",{"children":["__PAGE__","$L6",{},null,false]},null,false]},null,false],"$L7",false]],"m":"$undefined","G":["$8",[]],"s":false,"S":true}
b:I[25204,[],""]
c:I[42642,[],""]
d:I[18197,["8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7066","static/chunks/app/terms/page-c037cd4ed88fb89a.js"],""]
11:I[60433,[],"ViewportBoundary"]
13:I[60433,[],"MetadataBoundary"]
14:"$Sreact.suspense"
9:T11be,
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
            4:["$","body",null,{"className":"__variable_8eaea4 __variable_8c25df antialiased","children":[["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$9"}}],"$La"]}]
5:["$","$1","c",{"children":[null,["$","$Lb",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$Lc",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":"$undefined","forbidden":"$undefined","unauthorized":"$undefined"}]]}]
6:["$","$1","c",{"children":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-500 selection:text-white","children":["$","div",null,{"className":"container mx-auto px-6 py-16 max-w-4xl","children":[["$","div",null,{"className":"mb-12","children":[["$","$Ld",null,{"href":"/","className":"text-sm text-purple-400 hover:text-purple-300 transition-colors","children":"← Back to VultaCore"}],["$","h1",null,{"className":"text-4xl font-extrabold mt-4 mb-2 tracking-tight","children":"Terms of Service"}],["$","p",null,{"className":"text-slate-400 text-sm","children":"Last updated: November 18, 2026"}]]}],["$","div",null,{"className":"space-y-8 text-slate-300 leading-relaxed","children":[["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"1. Agreement to Terms"}],["$","p",null,{"children":["By accessing or using VultaCore (a product of TechProgression, \"we\", \"our\", or \"us\"), available at"," ",["$","a",null,{"href":"https://vultacore.techprogression.com","className":"text-purple-400 hover:underline","children":"vultacore.techprogression.com"}],", you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not access or use the platform."]}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"2. Description of Service"}],["$","p",null,{"children":"VultaCore provides developer productivity tools, cybersecurity threat intelligence, collaborative developer forums, and AI-assisted workflows. Services are provided through tiered subscription plans (Free, Standard, Premium, Enterprise)."}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"3. Accounts and Security"}],["$","p",null,{"children":["You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately at"," ",["$","a",null,{"href":"mailto:support@techprogression.com","className":"text-purple-400 hover:underline","children":"support@techprogression.com"}]," ","upon discovering any unauthorized use or security breach."]}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"4. Subscriptions & Billing"}],["$","p",null,{"children":"Payments on VultaCore are processed securely through Safepay (getsafepay.pk). When completing a checkout, you agree to Safepay's applicable payment processing terms and conditions."}],["$","p",null,{"children":["Paid plans are billed on a recurring monthly or annual basis unless cancelled prior to the end of the current billing cycle. Pricing details are published on our"," ",["$","$Ld",null,{"href":"/pricing","className":"text-purple-400 hover:underline","children":"Pricing page"}],"."]}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"5. Cancellation and Refunds"}],["$","p",null,{"children":["You may cancel your subscription at any time via your account settings or customer portal. For complete details regarding eligibility and refund requests, please review our"," ",["$","$Ld",null,{"href":"/refund","className":"text-purple-400 hover:underline","children":"Refund & Cancellation Policy"}],"."]}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"6. Prohibited Activities"}],["$","p",null,{"children":"You agree not to use VultaCore tools or threat intelligence for any unlawful activities, unauthorized penetration testing, malicious attacks against third parties, or distribution of malware. Violations will result in immediate account termination."}]]}],"$Le","$Lf"]}]]}]}],null,"$L10"]}]
7:["$","$1","h",{"children":[null,[["$","$L11",null,{"children":"$L12"}],["$","meta",null,{"name":"next-size-adjust","content":""}]],["$","$L13",null,{"children":["$","div",null,{"hidden":true,"children":["$","$14",null,{"fallback":null,"children":"$L15"}]}]}]]}]
16:I[46189,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"AuthProvider"]
17:I[72099,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"SettingsProvider"]
18:I[52328,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"NavigationEvents"]
19:I[76849,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"MaintenanceGuard"]
1a:I[74209,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"Analytics"]
1b:I[60433,[],"OutletBoundary"]
1d:I[19884,[],"AsyncMetadataOutlet"]
a:["$","$L16",null,{"children":["$","$L17",null,{"children":[["$","$14",null,{"fallback":null,"children":["$","$L18",null,{}]}],["$","$14",null,{"fallback":null,"children":["$","$L19",null,{}]}],["$","$Lb",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$Lc",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4","children":[["$","h1",null,{"className":"text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400","children":"404"}],["$","p",null,{"className":"text-slate-400 text-xl mb-8","children":"Page Not Found"}],["$","$Ld",null,{"href":"/","className":"px-6 py-2 rounded-full border border-white/20 hover:bg-white/10 transition-colors","children":"Return Home"}]]}],[]],"forbidden":"$undefined","unauthorized":"$undefined"}],["$","$L1a",null,{}]]}]}]
e:["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"7. Limitation of Liability"}],["$","p",null,{"children":"To the maximum extent permitted by applicable law, TechProgression and its affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the service."}]]}]
f:["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"8. Contact Information"}],["$","p",null,{"children":["For questions regarding these Terms of Service, contact us at:",["$","br",null,{}],["$","strong",null,{"children":"TechProgression / VultaCore"}],["$","br",null,{}],"Email:"," ",["$","a",null,{"href":"mailto:support@techprogression.com","className":"text-purple-400 hover:underline","children":"support@techprogression.com"}]]}]]}]
10:["$","$L1b",null,{"children":["$L1c",["$","$L1d",null,{"promise":"$@1e"}]]}]
12:[["$","meta","0",{"charSet":"utf-8"}],["$","meta","1",{"name":"viewport","content":"width=device-width, initial-scale=1"}]]
1c:null
1f:I[66644,[],"IconMark"]
1e:{"metadata":[["$","title","0",{"children":"Terms of Service — VultaCore | VultaCore"}],["$","meta","1",{"name":"description","content":"Terms and conditions governing the use of the VultaCore developer and cybersecurity platform."}],["$","meta","2",{"name":"robots","content":"index, follow"}],["$","link","3",{"rel":"canonical","href":"https://vultacore.techprogression.com/terms"}],["$","meta","4",{"property":"og:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","5",{"property":"og:description","content":"AI mini-bots, dev and cybersecurity forums, real-time analytics, and enterprise security tooling."}],["$","meta","6",{"property":"og:url","content":"https://vultacore.techprogression.com"}],["$","meta","7",{"property":"og:site_name","content":"VultaCore"}],["$","meta","8",{"property":"og:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","meta","9",{"property":"og:image:width","content":"1200"}],["$","meta","10",{"property":"og:image:height","content":"630"}],["$","meta","11",{"property":"og:image:alt","content":"VultaCore"}],["$","meta","12",{"property":"og:type","content":"website"}],["$","meta","13",{"name":"twitter:card","content":"summary_large_image"}],["$","meta","14",{"name":"twitter:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","15",{"name":"twitter:description","content":"AI-powered developer and security platform with forums, analytics, and AI bots."}],["$","meta","16",{"name":"twitter:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","link","17",{"rel":"shortcut icon","href":"/favicon.ico"}],["$","link","18",{"rel":"icon","href":"/favicon.ico","type":"image/x-icon","sizes":"32x32"}],["$","link","19",{"rel":"icon","href":"/favicon.ico"}],["$","link","20",{"rel":"apple-touch-icon","href":"/apple-touch-icon.png"}],["$","$L1f","21",{}]],"error":null,"digest":"$undefined"}
15:"$1e:metadata"
