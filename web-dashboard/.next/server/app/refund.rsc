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
            0:{"P":null,"b":"gHNqRquINZl-ywAzBFJq0","p":"","c":["","refund"],"i":false,"f":[[["",{"children":["refund",{"children":["__PAGE__",{}]}]},"$undefined","$undefined",true],["",["$","$1","c",{"children":[[["$","link","0",{"rel":"stylesheet","href":"/_next/static/css/15730e9f7c5c55ef.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","1",{"rel":"stylesheet","href":"/_next/static/css/42fe152da672fde0.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","2",{"rel":"stylesheet","href":"/_next/static/css/9038931003336d76.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}]],["$","html",null,{"lang":"en","suppressHydrationWarning":true,"children":[["$","head",null,{"children":[["$","script",null,{"type":"application/ld+json","dangerouslySetInnerHTML":{"__html":"$2"}}],["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$3"}}]]}],"$L4"]}]]}],{"children":["refund","$L5",{"children":["__PAGE__","$L6",{},null,false]},null,false]},null,false],"$L7",false]],"m":"$undefined","G":["$8",[]],"s":false,"S":true}
b:I[25204,[],""]
c:I[42642,[],""]
d:I[18197,["8197","static/chunks/8197-e2fcb43f38a2b4a7.js","469","static/chunks/app/refund/page-c037cd4ed88fb89a.js"],""]
f:I[60433,[],"ViewportBoundary"]
11:I[60433,[],"MetadataBoundary"]
12:"$Sreact.suspense"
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
6:["$","$1","c",{"children":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-500 selection:text-white","children":["$","div",null,{"className":"container mx-auto px-6 py-16 max-w-4xl","children":[["$","div",null,{"className":"mb-12","children":[["$","$Ld",null,{"href":"/","className":"text-sm text-purple-400 hover:text-purple-300 transition-colors","children":"← Back to VultaCore"}],["$","h1",null,{"className":"text-4xl font-extrabold mt-4 mb-2 tracking-tight","children":"Refund & Cancellation Policy"}],["$","p",null,{"className":"text-slate-400 text-sm","children":"Last updated: November 18, 2026"}]]}],["$","div",null,{"className":"space-y-8 text-slate-300 leading-relaxed","children":[["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"1. Cancellation Policy"}],["$","p",null,{"children":["You can cancel your VultaCore subscription at any time directly through your account dashboard under"," ",["$","$Ld",null,{"href":"/subscription","className":"text-purple-400 hover:underline","children":"Subscription Settings"}]," ","or via the customer portal link provided in your billing confirmation emails."]}],["$","p",null,{"children":"When you cancel a subscription:"}],["$","ul",null,{"className":"list-disc pl-6 space-y-2","children":[["$","li",null,{"children":[["$","strong",null,{"children":"Scheduled Cancellation:"}]," Your cancellation will take effect at the end of your current paid billing period. You will retain full access to your plan features until that date."]}],["$","li",null,{"children":[["$","strong",null,{"children":"No Further Charges:"}]," You will not be billed for any subsequent billing periods after cancellation is scheduled."]}]]}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"2. 14-Day Refund Guarantee"}],["$","p",null,{"children":["We want you to be completely satisfied with VultaCore. If you are unsatisfied with your paid subscription for any reason, you may request a full refund within ",["$","strong",null,{"children":"14 days"}]," of your initial purchase or renewal date."]}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"3. How to Request a Refund"}],["$","p",null,{"children":["Because our payments are processed via ",["$","strong",null,{"children":"Safepay"}],", refunds may be requested through:"]}],["$","ul",null,{"className":"list-disc pl-6 space-y-2","children":["$","li",null,{"children":[["$","strong",null,{"children":"VultaCore Support:"}]," Email"," ",["$","a",null,{"href":"mailto:support@techprogression.com","className":"text-purple-400 hover:underline","children":"support@techprogression.com"}]," ","with your account email and Safepay tracker / transaction reference ID."]}]}],["$","p",null,{"children":"Approved refunds are processed back to the original payment method (Credit/Debit Card, Raast, mobile wallet, or bank transfer) within 5–10 business days depending on your financial institution."}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"4. Exceptions"}],["$","p",null,{"children":"Refund requests submitted beyond the 14-day window or accounts terminated for violation of our Terms of Service (e.g., unlawful security attacks or abuse of developer APIs) are not eligible for refunds."}]]}],["$","section",null,{"className":"space-y-3","children":[["$","h2",null,{"className":"text-xl font-bold text-white","children":"5. Contact Information"}],["$","p",null,{"children":["If you have any questions regarding cancellations or refunds:",["$","br",null,{}],["$","strong",null,{"children":"TechProgression / VultaCore"}],["$","br",null,{}],"Email:"," ",["$","a",null,{"href":"mailto:support@techprogression.com","className":"text-purple-400 hover:underline","children":"support@techprogression.com"}]]}]]}]]}]]}]}],null,"$Le"]}]
7:["$","$1","h",{"children":[null,[["$","$Lf",null,{"children":"$L10"}],["$","meta",null,{"name":"next-size-adjust","content":""}]],["$","$L11",null,{"children":["$","div",null,{"hidden":true,"children":["$","$12",null,{"fallback":null,"children":"$L13"}]}]}]]}]
14:I[46189,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"AuthProvider"]
15:I[72099,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"SettingsProvider"]
16:I[52328,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"NavigationEvents"]
17:I[76849,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"MaintenanceGuard"]
18:I[74209,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"Analytics"]
19:I[60433,[],"OutletBoundary"]
1b:I[19884,[],"AsyncMetadataOutlet"]
a:["$","$L14",null,{"children":["$","$L15",null,{"children":[["$","$12",null,{"fallback":null,"children":["$","$L16",null,{}]}],["$","$12",null,{"fallback":null,"children":["$","$L17",null,{}]}],["$","$Lb",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$Lc",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4","children":[["$","h1",null,{"className":"text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400","children":"404"}],["$","p",null,{"className":"text-slate-400 text-xl mb-8","children":"Page Not Found"}],["$","$Ld",null,{"href":"/","className":"px-6 py-2 rounded-full border border-white/20 hover:bg-white/10 transition-colors","children":"Return Home"}]]}],[]],"forbidden":"$undefined","unauthorized":"$undefined"}],["$","$L18",null,{}]]}]}]
e:["$","$L19",null,{"children":["$L1a",["$","$L1b",null,{"promise":"$@1c"}]]}]
10:[["$","meta","0",{"charSet":"utf-8"}],["$","meta","1",{"name":"viewport","content":"width=device-width, initial-scale=1"}]]
1a:null
1d:I[66644,[],"IconMark"]
1c:{"metadata":[["$","title","0",{"children":"Refund & Cancellation Policy — VultaCore | VultaCore"}],["$","meta","1",{"name":"description","content":"VultaCore's refund and cancellation terms for developer platform subscriptions and digital services."}],["$","meta","2",{"name":"robots","content":"index, follow"}],["$","link","3",{"rel":"canonical","href":"https://vultacore.techprogression.com/refund"}],["$","meta","4",{"property":"og:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","5",{"property":"og:description","content":"AI mini-bots, dev and cybersecurity forums, real-time analytics, and enterprise security tooling."}],["$","meta","6",{"property":"og:url","content":"https://vultacore.techprogression.com"}],["$","meta","7",{"property":"og:site_name","content":"VultaCore"}],["$","meta","8",{"property":"og:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","meta","9",{"property":"og:image:width","content":"1200"}],["$","meta","10",{"property":"og:image:height","content":"630"}],["$","meta","11",{"property":"og:image:alt","content":"VultaCore"}],["$","meta","12",{"property":"og:type","content":"website"}],["$","meta","13",{"name":"twitter:card","content":"summary_large_image"}],["$","meta","14",{"name":"twitter:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","15",{"name":"twitter:description","content":"AI-powered developer and security platform with forums, analytics, and AI bots."}],["$","meta","16",{"name":"twitter:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","link","17",{"rel":"shortcut icon","href":"/favicon.ico"}],["$","link","18",{"rel":"icon","href":"/favicon.ico","type":"image/x-icon","sizes":"32x32"}],["$","link","19",{"rel":"icon","href":"/favicon.ico"}],["$","link","20",{"rel":"apple-touch-icon","href":"/apple-touch-icon.png"}],["$","$L1d","21",{}]],"error":null,"digest":"$undefined"}
13:"$1c:metadata"
