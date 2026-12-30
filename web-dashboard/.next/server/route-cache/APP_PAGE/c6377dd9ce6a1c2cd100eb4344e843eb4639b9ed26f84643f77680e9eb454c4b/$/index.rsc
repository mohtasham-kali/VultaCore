1:"$Sreact.fragment"
7:I[3536,[],""]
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
            0:{"P":null,"b":"gHNqRquINZl-ywAzBFJq0","p":"","c":["",""],"i":false,"f":[[["",{"children":["__PAGE__",{}]},"$undefined","$undefined",true],["",["$","$1","c",{"children":[[["$","link","0",{"rel":"stylesheet","href":"/_next/static/css/15730e9f7c5c55ef.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","1",{"rel":"stylesheet","href":"/_next/static/css/42fe152da672fde0.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}],["$","link","2",{"rel":"stylesheet","href":"/_next/static/css/9038931003336d76.css","precedence":"next","crossOrigin":"$undefined","nonce":"$undefined"}]],["$","html",null,{"lang":"en","suppressHydrationWarning":true,"children":[["$","head",null,{"children":[["$","script",null,{"type":"application/ld+json","dangerouslySetInnerHTML":{"__html":"$2"}}],["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$3"}}]]}],"$L4"]}]]}],{"children":["__PAGE__","$L5",{},null,false]},null,false],"$L6",false]],"m":"$undefined","G":["$7",[]],"s":false,"S":true}
a:I[18197,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","3765","static/chunks/3765-db0017964ac55b87.js","7767","static/chunks/7767-8630727929d9f7cd.js","358","static/chunks/358-9ff642b94c2c207c.js","8974","static/chunks/app/page-16358d8413fc6183.js"],""]
b:I[22092,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","3765","static/chunks/3765-db0017964ac55b87.js","7767","static/chunks/7767-8630727929d9f7cd.js","358","static/chunks/358-9ff642b94c2c207c.js","8974","static/chunks/app/page-16358d8413fc6183.js"],"NotificationCenter"]
c:I[55923,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","3765","static/chunks/3765-db0017964ac55b87.js","7767","static/chunks/7767-8630727929d9f7cd.js","358","static/chunks/358-9ff642b94c2c207c.js","8974","static/chunks/app/page-16358d8413fc6183.js"],"UserDropdown"]
d:I[15779,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","3765","static/chunks/3765-db0017964ac55b87.js","7767","static/chunks/7767-8630727929d9f7cd.js","358","static/chunks/358-9ff642b94c2c207c.js","8974","static/chunks/app/page-16358d8413fc6183.js"],"default"]
17:I[60433,[],"ViewportBoundary"]
19:I[60433,[],"MetadataBoundary"]
1a:"$Sreact.suspense"
8:T11be,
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
            4:["$","body",null,{"className":"__variable_8eaea4 __variable_8c25df antialiased","children":[["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$8"}}],"$L9"]}]
5:["$","$1","c",{"children":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-white selection:bg-purple-500 selection:text-white","children":[["$","div",null,{"className":"fixed inset-0 z-0 pointer-events-none","children":[["$","div",null,{"className":"absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-700/20 rounded-full blur-[100px]"}],["$","div",null,{"className":"absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-700/20 rounded-full blur-[100px]"}]]}],["$","main",null,{"className":"relative z-10 container mx-auto px-6 py-12","children":[["$","header",null,{"className":"flex flex-wrap justify-between items-center gap-4 mb-16","children":[["$","div",null,{"className":"flex items-center gap-8","children":[["$","$La",null,{"href":"/","className":"text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400","children":"VultaCore"}],["$","nav",null,{"aria-label":"Primary navigation","className":"hidden md:flex items-center gap-6 text-sm text-slate-300","children":[["$","$La",null,{"href":"/about","className":"hover:text-white transition-colors","children":"About"}],["$","$La",null,{"href":"/pricing","className":"hover:text-white transition-colors","children":"Pricing"}],["$","$La",null,{"href":"/download","className":"hover:text-white transition-colors","children":"Download"}],["$","$La",null,{"href":"/contact","className":"hover:text-white transition-colors","children":"Contact"}],["$","$La",null,{"href":"/terms","className":"hover:text-white transition-colors","children":"Terms"}]]}]]}],["$","div",null,{"className":"flex gap-6 items-center","children":[["$","$Lb",null,{}],["$","div",null,{"className":"w-px h-6 bg-white/10"}],["$","$Lc",null,{}]]}]]}],["$","div",null,{"className":"mb-20 text-center","children":[["$","h1",null,{"className":"text-6xl font-extrabold mb-6 tracking-tight","children":["The Future of ",["$","span",null,{"className":"text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400","children":"Development"}]," & ",["$","span",null,{"className":"text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400","children":"Security"}]]}],["$","p",null,{"className":"text-slate-400 text-xl max-w-2xl mx-auto mb-8","children":"A unified ecosystem for developers and security researchers. AI-powered assistance, real-time analytics, and community-driven knowledge."}],["$","div",null,{"className":"flex flex-wrap justify-center gap-4 mb-8","children":[["$","$La",null,{"href":"/forum/dev","className":"px-8 py-3 rounded-xl bg-white text-black font-semibold hover:scale-105 transition-transform","children":"Join Forum"}],["$","$La",null,{"href":"/bots/general","className":"px-8 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all","children":"Launch AI Bot"}]]}],["$","form",null,{"action":"/forum/dev","method":"get","toolname":"vultacore_quick_search","tooldescription":"Search the VultaCore developer forum for technical Q&A, code discussions, and security intelligence","className":"max-w-lg mx-auto flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-1.5 backdrop-blur-sm","children":[["$","$Ld",null,{"ref":"$undefined","iconNode":[["path",{"d":"m21 21-4.34-4.34","key":"14j7rj"}],["circle",{"cx":"11","cy":"11","r":"8","key":"4ej97u"}]],"className":"lucide-search w-4 h-4 text-slate-400 ml-3 shrink-0"}],["$","input",null,{"type":"search","name":"q","required":true,"toolparamdescription":"Search keyword or question topic","placeholder":"Search developer discussions, CVEs, or AI prompts...","aria-label":"Search VultaCore forum","className":"flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder:text-slate-500 outline-none"}],["$","button",null,{"type":"submit","className":"px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-semibold hover:brightness-110 transition-all shrink-0","children":"Search"}]]}]]}],["$","div",null,{"className":"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6","children":[["$","$La","0",{"href":"/forum/dev","className":"group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 group-hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1","children":["$Le","$Lf"]}],"$L10","$L11","$L12","$L13","$L14"]}]]}],"$L15"]}],null,"$L16"]}]
6:["$","$1","h",{"children":[null,[["$","$L17",null,{"children":"$L18"}],["$","meta",null,{"name":"next-size-adjust","content":""}]],["$","$L19",null,{"children":["$","div",null,{"hidden":true,"children":["$","$1a",null,{"fallback":null,"children":"$L1b"}]}]}]]}]
1c:I[46189,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"AuthProvider"]
1d:I[72099,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"SettingsProvider"]
1e:I[52328,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"NavigationEvents"]
1f:I[76849,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"MaintenanceGuard"]
20:I[25204,[],""]
21:I[42642,[],""]
22:I[74209,["4339","static/chunks/d28dc9c7-4efb5122fcd28ca9.js","7593","static/chunks/7593-9315266717553969.js","8197","static/chunks/8197-e2fcb43f38a2b4a7.js","7644","static/chunks/7644-7e2ea74a33a19536.js","7177","static/chunks/app/layout-1eeb1a93a3b109e0.js"],"Analytics"]
23:I[60433,[],"OutletBoundary"]
25:I[19884,[],"AsyncMetadataOutlet"]
9:["$","$L1c",null,{"children":["$","$L1d",null,{"children":[["$","$1a",null,{"fallback":null,"children":["$","$L1e",null,{}]}],["$","$1a",null,{"fallback":null,"children":["$","$L1f",null,{}]}],["$","$L20",null,{"parallelRouterKey":"children","error":"$undefined","errorStyles":"$undefined","errorScripts":"$undefined","template":["$","$L21",null,{}],"templateStyles":"$undefined","templateScripts":"$undefined","notFound":[["$","div",null,{"className":"min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4","children":[["$","h1",null,{"className":"text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400","children":"404"}],["$","p",null,{"className":"text-slate-400 text-xl mb-8","children":"Page Not Found"}],["$","$La",null,{"href":"/","className":"px-6 py-2 rounded-full border border-white/20 hover:bg-white/10 transition-colors","children":"Return Home"}]]}],[]],"forbidden":"$undefined","unauthorized":"$undefined"}],["$","$L22",null,{}]]}]}]
e:["$","div",null,{"className":"absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"}]
f:["$","div",null,{"className":"relative z-10","children":[["$","h3",null,{"className":"text-xl font-bold mb-2","children":"Dev Forum"}],["$","p",null,{"className":"text-slate-400","children":"Q&A with reputation points and rewards."}]]}]
10:["$","$La","1",{"href":"/forum/cyber","className":"group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 group-hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1","children":[["$","div",null,{"className":"absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"}],["$","div",null,{"className":"relative z-10","children":[["$","h3",null,{"className":"text-xl font-bold mb-2","children":"Security Hub"}],["$","p",null,{"className":"text-slate-400","children":"Exclusive cyber security discussions and tools."}]]}]]}]
11:["$","$La","2",{"href":"/bots/general","className":"group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 group-hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1","children":[["$","div",null,{"className":"absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"}],["$","div",null,{"className":"relative z-10","children":[["$","h3",null,{"className":"text-xl font-bold mb-2","children":"AI Mini Bots"}],["$","p",null,{"className":"text-slate-400","children":"Deploy specialized bots for code and security."}]]}]]}]
12:["$","$La","3",{"href":"/analytics","className":"group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 group-hover:border-orange-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1","children":[["$","div",null,{"className":"absolute inset-0 bg-gradient-to-br from-orange-500/20 to-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"}],["$","div",null,{"className":"relative z-10","children":[["$","h3",null,{"className":"text-xl font-bold mb-2","children":"Analytics"}],["$","p",null,{"className":"text-slate-400","children":"Real-time usage insights and visual charts."}]]}]]}]
13:["$","$La","4",{"href":"/profile","className":"group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 group-hover:border-indigo-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1","children":[["$","div",null,{"className":"absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-violet-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"}],["$","div",null,{"className":"relative z-10","children":[["$","h3",null,{"className":"text-xl font-bold mb-2","children":"Profile & Points"}],["$","p",null,{"className":"text-slate-400","children":"Track your progress and leaderboard status."}]]}]]}]
14:["$","$La","5",{"href":"/settings","className":"group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 group-hover:border-slate-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1","children":[["$","div",null,{"className":"absolute inset-0 bg-gradient-to-br from-slate-700/50 to-slate-800/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"}],["$","div",null,{"className":"relative z-10","children":[["$","h3",null,{"className":"text-xl font-bold mb-2","children":"System Settings"}],["$","p",null,{"className":"text-slate-400","children":"Configure AI models and notification preferences."}]]}]]}]
15:["$","footer",null,{"className":"relative z-10 border-t border-white/5 mt-16 py-10","children":["$","div",null,{"className":"container mx-auto px-6","children":["$","div",null,{"className":"flex flex-col md:flex-row justify-between items-center gap-6","children":[["$","div",null,{"className":"flex flex-col sm:flex-row items-center gap-3 text-slate-500 text-sm","children":[["$","span",null,{"children":["© ",2026," TechProgression · VultaCore"]}],["$","span",null,{"className":"hidden sm:inline text-slate-700","children":"•"}],["$","a",null,{"href":"mailto:support@techprogression.com","className":"flex items-center gap-1.5 text-slate-400 hover:text-purple-400 transition-colors","title":"Contact Customer Support","children":[["$","$Ld",null,{"ref":"$undefined","iconNode":[["path",{"d":"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7","key":"132q7q"}],["rect",{"x":"2","y":"4","width":"20","height":"16","rx":"2","key":"izxlao"}]],"className":"lucide-mail w-3.5 h-3.5 text-purple-400"}],"support@techprogression.com"]}]]}],["$","nav",null,{"aria-label":"Footer links","className":"flex flex-wrap gap-6 text-sm text-slate-400","children":[["$","$La",null,{"href":"/about","className":"hover:text-white transition-colors","children":"About"}],["$","$La",null,{"href":"/contact","className":"hover:text-white transition-colors","children":"Contact"}],["$","$La",null,{"href":"/pricing","className":"hover:text-white transition-colors","children":"Pricing"}],["$","$La",null,{"href":"/download","className":"hover:text-white transition-colors","children":"Download"}],["$","$La",null,{"href":"/enterprise-contact","className":"hover:text-white transition-colors","children":"Enterprise"}],["$","$La",null,{"href":"/terms","className":"hover:text-white transition-colors","children":"Terms of Service"}],["$","$La",null,{"href":"/privacy","className":"hover:text-white transition-colors","children":"Privacy Policy"}],["$","$La",null,{"href":"/refund","className":"hover:text-white transition-colors","children":"Refund Policy"}],["$","a",null,{"href":"/llms.txt","className":"hover:text-white transition-colors","children":"llms.txt"}]]}]]}]}]}]
16:["$","$L23",null,{"children":["$L24",["$","$L25",null,{"promise":"$@26"}]]}]
18:[["$","meta","0",{"charSet":"utf-8"}],["$","meta","1",{"name":"viewport","content":"width=device-width, initial-scale=1"}]]
24:null
27:I[66644,[],"IconMark"]
26:{"metadata":[["$","title","0",{"children":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","1",{"name":"description","content":"A unified ecosystem for developers and security researchers. AI-powered assistance, real-time analytics, community forums, and security tooling."}],["$","meta","2",{"name":"robots","content":"index, follow"}],["$","link","3",{"rel":"canonical","href":"https://vultacore.techprogression.com"}],["$","meta","4",{"property":"og:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","5",{"property":"og:description","content":"AI mini-bots, dev and cybersecurity forums, real-time analytics, and enterprise security tooling."}],["$","meta","6",{"property":"og:url","content":"https://vultacore.techprogression.com"}],["$","meta","7",{"property":"og:site_name","content":"VultaCore"}],["$","meta","8",{"property":"og:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","meta","9",{"property":"og:image:width","content":"1200"}],["$","meta","10",{"property":"og:image:height","content":"630"}],["$","meta","11",{"property":"og:image:alt","content":"VultaCore"}],["$","meta","12",{"property":"og:type","content":"website"}],["$","meta","13",{"name":"twitter:card","content":"summary_large_image"}],["$","meta","14",{"name":"twitter:title","content":"VultaCore — Developer & Cybersecurity Platform"}],["$","meta","15",{"name":"twitter:description","content":"AI-powered developer and security platform with forums, analytics, and AI bots."}],["$","meta","16",{"name":"twitter:image","content":"https://vultacore.techprogression.com/icon_master.png"}],["$","link","17",{"rel":"shortcut icon","href":"/favicon.ico"}],["$","link","18",{"rel":"icon","href":"/favicon.ico","type":"image/x-icon","sizes":"32x32"}],["$","link","19",{"rel":"icon","href":"/favicon.ico"}],["$","link","20",{"rel":"apple-touch-icon","href":"/apple-touch-icon.png"}],["$","$L27","21",{}]],"error":null,"digest":"$undefined"}
1b:"$26:metadata"
