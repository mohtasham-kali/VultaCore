1:"$Sreact.fragment"
9:I[3536,[],""]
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
            0:{"P":null,"b":"gHNqRquINZl-ywAzBFJq0","p":"","c":["","welcome"],"i":false,"f":[[["",{"children":["(app)",{"children":["welcome",{"children":["__PAGE__",{}]}]}]},"$undefined","$undefined",true],["",["$","$1","c",{"children":[[["$","link","0",{"rel":"stylesheet","href":"/_next/static/css/15730e9f7c5c55ef.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","1",{"rel":"stylesheet","href":"/_next/static/css/42fe152da672fde0.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","2",{"rel":"stylesheet","href":"/_next/static/css/9038931003336d76.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}]],["$","html",null,{"lang":"en","suppressHydrationWarning":true,"children":[["$","head",null,{"children":[["$","script",null,{"type":"application/ld+json","dangerouslySetInnerHTML":{"__html":"$2"}}],["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$3"}}]]}],"$L4"]}]]}],{"children":["(app)","$L5",{"children":["welcome","$L6",{"children":["__PAGE__","$L7",{},null,false]},null,false]},null,false]},null,false],"$L8",false]],"m":"$undefined","G":["$9",[]],"s":false,"S":true}
c:I[16027,[],"ClientSegmentRoot"]
d:I[72789,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","3765","static/chunks/3765-db0017964ac55b87.js","7719","static/chunks/7719-71e2c4d5fab32785.js","7767","static/chunks/7767-8630727929d9f7cd.js","1","static/chunks/1-f85772fc91b4b198.js","358","static/chunks/358-9ff642b94c2c207c.js","4944","static/chunks/app/(app)/layout-0d643c1ba2dfb3b8.js"],"default"]
e:I[25204,[],""]
f:I[42642,[],""]
11:I[15779,["8197","static/chunks/8197-e2fcb43f38a2b4a7.js","6612","static/chunks/app/(app)/welcome/page-868c8094b468adcd.js"],"default"]
12:I[18197,["8197","static/chunks/8197-e2fcb43f38a2b4a7.js","6612","static/chunks/app/(app)/welcome/page-868c8094b468adcd.js"],""]
17:I[60433,[],"ViewportBoundary"]
19:I[60433,[],"MetadataBoundary"]
1a:"$Sreact.suspense"
a:T11be,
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
            4:["$","body",null,{"className":"__variable_8eaea4 __variable_8c25df antialiased","children":[["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$a"}}],"$Lb"]}]
5:["$","$1","c",{"children":[null,["$","$Lc",null,{"Component":"$d","slots":{"children":["$","$Le",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$Lf",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":"$undefined","forbidden":"$undefined","unauthorized":"$undefined"}]},"params":{},"promise":"$@10"}]]}]
6:["$","$1","c",{"children":[null,["$","$Le",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$Lf",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":"$undefined","forbidden":"$undefined","unauthorized":"$undefined"}]]}]
7:["$","$1","c",{"children":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-500 selection:text-white flex items-center justify-center p-6","children":[["$","div",null,{"className":"fixed inset-0 z-0 pointer-events-none","children":[["$","div",null,{"className":"absolute top-1/4 left-1/4 w-[35%] h-[35%] bg-purple-700/20 rounded-full blur-[120px]"}],["$","div",null,{"className":"absolute bottom-1/4 right-1/4 w-[35%] h-[35%] bg-blue-700/20 rounded-full blur-[120px]"}]]}],["$","div",null,{"className":"relative z-10 max-w-2xl w-full bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 backdrop-blur-md shadow-2xl text-center space-y-8 animate-in fade-in zoom-in-95 duration-500","children":[["$","div",null,{"className":"w-20 h-20 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10","children":["$","$L11",null,{"ref":"$undefined","iconNode":[["circle",{"cx":"12","cy":"12","r":"10","key":"1mglay"}],["path",{"d":"m9 12 2 2 4-4","key":"dzmm74"}]],"className":"lucide-circle-check w-10 h-10"}]}],["$","div",null,{"className":"space-y-3","children":[["$","span",null,{"className":"text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20","children":"Payment Confirmed"}],["$","h1",null,{"className":"text-3xl md:text-4xl font-extrabold text-white tracking-tight","children":["Welcome to ",["$","span",null,{"className":"text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400","children":"VultaCore"}]]}],["$","p",null,{"className":"text-slate-400 text-sm md:text-base leading-relaxed","children":"Your subscription has been processed and activated. Your account tier, enhanced AI engines, and cybersecurity tools are now unlocked."}]]}],["$","div",null,{"className":"grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left","children":[["$","$L12",null,{"href":"/bots/cyber","className":"p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group","children":[["$","$L11",null,{"ref":"$undefined","iconNode":[["path",{"d":"M12 8V4H8","key":"hb8ula"}],["rect",{"width":"16","height":"12","x":"4","y":"8","rx":"2","key":"enze0r"}],["path",{"d":"M2 14h2","key":"vft8re"}],["path",{"d":"M20 14h2","key":"4cs60a"}],["path",{"d":"M15 13v2","key":"1xurst"}],["path",{"d":"M9 13v2","key":"rq6x2g"}]],"className":"lucide-bot w-5 h-5 text-purple-400 mb-2 group-hover:scale-110 transition-transform"}],["$","h4",null,{"className":"text-sm font-bold text-white","children":"AI Cyber Bots"}],["$","p",null,{"className":"text-xs text-slate-400 mt-1","children":"Start reasoning with Claude 3 & Gemini Pro."}]]}],["$","$L12",null,{"href":"/forum/dev","className":"p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group","children":[["$","$L11",null,{"ref":"$undefined","iconNode":[["path",{"d":"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z","key":"18887p"}]],"className":"lucide-message-square w-5 h-5 text-blue-400 mb-2 group-hover:scale-110 transition-transform"}],["$","h4",null,{"className":"text-sm font-bold text-white","children":"Dev Forums"}],["$","p",null,{"className":"text-xs text-slate-400 mt-1","children":"Collaborate with the developer community."}]]}],["$","$L12",null,{"href":"/subscription","className":"p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group","children":[["$","$L11",null,{"ref":"$undefined","iconNode":[["rect",{"width":"20","height":"14","x":"2","y":"5","rx":"2","key":"ynyp8z"}],["line",{"x1":"2","x2":"22","y1":"10","y2":"10","key":"1b3vmo"}]],"className":"lucide-credit-card w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform"}],["$","h4",null,{"className":"text-sm font-bold text-white","children":"Subscription"}],["$","p",null,{"className":"text-xs text-slate-400 mt-1","children":"View billing details and invoices."}]]}]]}],["$","div",null,{"className":"pt-2","children":["$","$L12",null,{"href":"/","className":"inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg shadow-purple-500/25 hover:brightness-110 transition-all text-sm","children":["$L13","$L14"]}]}],"$L15"]}]]}],null,"$L16"]}]
8:["$","$1","h",{"children":[null,[["$","$L17",null,{"children":"$L18"}],["$","meta",null,{"name":"next-size-adjust","content":""}]],["$","$L19",null,{"children":["$","div",null,{"hidden":true,"children":["$","$1a",null,{"fallback":null,"children":"$L1b"}]}]}]]}]
1c:I[46189,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"AuthProvider"]
1d:I[72099,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"SettingsProvider"]
1e:I[52328,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"NavigationEvents"]
1f:I[76849,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"MaintenanceGuard"]
20:I[74209,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"Analytics"]
21:I[60433,[],"OutletBoundary"]
23:I[19884,[],"AsyncMetadataOutlet"]
b:["$","$L1c",null,{"children":["$","$L1d",null,{"children":[["$","$1a",null,{"fallback":null,"children":["$","$L1e",null,{}]}],["$","$1a",null,{"fallback":null,"children":["$","$L1f",null,{}]}],["$","$Le",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$Lf",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4","children":[["$","h1",null,{"className":"text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400","children":"404"}],["$","p",null,{"className":"text-slate-400 text-xl mb-8","children":"Page Not Found"}],["$","$L12",null,{"href":"/","className":"px-6 py-2 rounded-full border border-white/20 hover:bg-white/10 transition-colors","children":"Return Home"}]]}],[]],"forbidden":"$undefined","unauthorized":"$undefined"}],["$","$L20",null,{}]]}]}]
13:["$","span",null,{"children":"Go to Dashboard"}]
14:["$","$L11",null,{"ref":"$undefined","iconNode":[["path",{"d":"M5 12h14","key":"1ays0h"}],["path",{"d":"m12 5 7 7-7 7","key":"xquz4c"}]],"className":"lucide-arrow-right w-4 h-4"}]
15:["$","div",null,{"className":"flex items-center justify-center gap-2 text-xs text-slate-500 pt-4 border-t border-white/5","children":[["$","$L11",null,{"ref":"$undefined","iconNode":[["path",{"d":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z","key":"oel41y"}],["path",{"d":"m9 12 2 2 4-4","key":"dzmm74"}]],"className":"lucide-shield-check w-4 h-4 text-purple-400"}],["$","span",null,{"children":"Billed securely via Safepay"}]]}]
16:["$","$L21",null,{"children":["$L22",["$","$L23",null,{"promise":"$@24"}]]}]
10:"$5:props:children:1:props:params"
18:[["$","meta","0",{"charSet":"utf-8"}],["$","meta","1",{"name":"viewport","content":"width=device-width, initial-scale=1"}]]
22:null
25:I[66644,[],"IconMark"]
24:{"metadata":[["$","title","0",{"children":"Welcome to VultaCore — Subscription Confirmed | VultaCore"}],["$","meta","1",{"name":"description","content":"Thank you for subscribing to VultaCore. Your new features and capabilities are now ready."}],["$","meta","2",{"name":"robots","content":"index, follow"}],["$","link","3",{"rel":"canonical","href":"https://vultacore.techprogression.com"}],["$","meta","4",{"property":"og:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","5",{"property":"og:description","content":"AI mini-bots, dev and cybersecurity forums, real-time analytics, and enterprise security tooling."}],["$","meta","6",{"property":"og:url","content":"https://vultacore.techprogression.com"}],["$","meta","7",{"property":"og:site_name","content":"VultaCore"}],["$","meta","8",{"property":"og:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","meta","9",{"property":"og:image:width","content":"1200"}],["$","meta","10",{"property":"og:image:height","content":"630"}],["$","meta","11",{"property":"og:image:alt","content":"VultaCore"}],["$","meta","12",{"property":"og:type","content":"website"}],["$","meta","13",{"name":"twitter:card","content":"summary_large_image"}],["$","meta","14",{"name":"twitter:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","15",{"name":"twitter:description","content":"AI-powered developer and security platform with forums, analytics, and AI bots."}],["$","meta","16",{"name":"twitter:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","link","17",{"rel":"shortcut icon","href":"/favicon.ico"}],["$","link","18",{"rel":"icon","href":"/favicon.ico","type":"image/x-icon","sizes":"32x32"}],["$","link","19",{"rel":"icon","href":"/favicon.ico"}],["$","link","20",{"rel":"apple-touch-icon","href":"/apple-touch-icon.png"}],["$","$L25","21",{}]],"error":null,"digest":"$undefined"}
1b:"$24:metadata"
