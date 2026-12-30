(()=>{var a={};a.id=8045,a.ids=[8045],a.modules={261:a=>{"use strict";a.exports=require("next/dist/shared/lib/router/utils/app-paths")},3295:a=>{"use strict";a.exports=require("next/dist/server/app-render/after-task-async-storage.external.js")},10846:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},19121:a=>{"use strict";a.exports=require("next/dist/server/app-render/action-async-storage.external.js")},22329:(a,b,c)=>{"use strict";c.r(b),c.d(b,{handler:()=>H,patchFetch:()=>G,routeModule:()=>C,serverHooks:()=>F,workAsyncStorage:()=>D,workUnitAsyncStorage:()=>E});var d={};c.r(d),c.d(d,{GET:()=>A,HEAD:()=>B});var e=c(44112),f=c(73125),g=c(53588),h=c(79510),i=c(11932),j=c(261),k=c(11290),l=c(42600),m=c(49704),n=c(57451),o=c(67845),p=c(74951),q=c(95017),r=c(47102),s=c(86439),t=c(86671),u=c(8916),v=c(79113);let w="https://vultacore.techprogression.com",x=`<${w}/llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt", <${w}/llms.txt>; rel="service-doc"; type="text/plain", <${w}/?format=md>; rel="alternate"; type="text/markdown"; title="Markdown", <${w}/.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json", <${w}/.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json", <${w}/sitemap.xml>; rel="sitemap"; type="application/xml"`,y={"/":`# VultaCore

> A unified developer and cybersecurity platform combining AI-powered assistance, real-time analytics, community forums, and security tooling.

**URL:** ${w}/  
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
| Home | ${w}/ | Platform overview and navigation hub |
| About | ${w}/about | Company, architecture, and platform overview |
| Contact | ${w}/contact | General support, billing, and security contact details |
| Pricing | ${w}/pricing | Free, Standard, Premium, and Custom Enterprise plans |
| Subscription | ${w}/subscription | Manage subscriptions, upgrades, downgrades, and custom requests |
| Download | ${w}/download | Desktop app installers |
| Dev Forum | ${w}/forum/dev | Developer Q&A |
| Security Hub | ${w}/forum/cyber | Cybersecurity intelligence and discussions |
| Terms of Service | ${w}/terms | Legal terms and conditions |
| Privacy Policy | ${w}/privacy | Data privacy and security disclosures |
| Refund Policy | ${w}/refund | Billing & refund policy |

## Subscription Plans

- **Free ($0)** — Community Forum Access, Basic AI Chat (5/day), Public Analytics, Standard Support
- **Standard ($29/mo)** — All Free features plus Basic AI Chat (100/day), Gemini Pro AI, Personal Analytics, Priority Forum Support, API Access (5,000/day)
- **Premium ($99/mo)** — All Standard features plus Private Security Hub, Advanced Threat Intelligence, Claude 3 & Llama 3 AI Engines, Unlimited API Calls
- **Enterprise (Custom)** — All Premium features plus administrator-configured SLA guarantees, dedicated private AI instance, white-label options, and 24/7 phone & Slack support

## Machine-Readable Discovery

- Sitemap: ${w}/sitemap.xml
- robots.txt: ${w}/robots.txt
- llms.txt: ${w}/llms.txt
- MCP Server Card: ${w}/.well-known/mcp/server-card.json
- MCP Endpoint: ${w}/api/mcp
- Health: ${w}/health

## Content Policy

Content-Signal: search=yes, ai-train=no, ai-input=yes
`,"/about":`# About VultaCore — TechProgression

> VultaCore is a unified developer and cybersecurity SaaS platform operated by TechProgression.

- **Canonical URL:** ${w}/about
- **Contact:** mailto:support@techprogression.com
- **Security & Enterprise:** mailto:mohtisham@techprogression.com
- **Legal Links:** [Terms](${w}/terms) \xb7 [Privacy](${w}/privacy) \xb7 [Refund](${w}/refund)
`,"/pricing":`# VultaCore Pricing Plans

- **Free ($0/mo):** Community Forum, Public Analytics, Basic AI Chat (5/day), Standard Support.
- **Standard ($29/mo):** Gemini Pro AI Engine, Personal Analytics, REST & WebSocket API Access (5,000/day), Basic AI Chat (100/day), Priority Forum Support.
- **Premium ($99/mo):** Private Security Hub, Claude 3 & Llama 3 AI Engines, Advanced Threat Intelligence, Unlimited API Access.
- **Enterprise (Custom):** Custom administrator-approved features, dedicated AI instances, 99.9% SLA guarantees, white-label options, and 24/7 support.
`,"/contact":`# Contact VultaCore & TechProgression

- **General & Billing Support:** mailto:support@techprogression.com
- **Enterprise & Security:** mailto:mohtisham@techprogression.com
- **Enterprise Inquiry Portal:** ${w}/enterprise-contact
`};function z(a,b){let{searchParams:c}=new URL(a.url),d=(a.headers.get("accept")||"").toLowerCase(),e=c.get("format"),f=c.get("path")||"/";if(!("md"===e||d.includes("text/markdown")||d.includes("text/plain")||d.includes("*/*")||""===d))return new v.NextResponse(null,{status:406,statusText:"Not Acceptable — use Accept: text/markdown or ?format=md",headers:{Vary:"Accept"}});let g=y[f]||y["/"],h=String(Math.ceil(g.length/4));return new v.NextResponse(b?g:null,{status:200,headers:{"Content-Type":"text/markdown; charset=utf-8","Cache-Control":"public, max-age=3600, stale-while-revalidate=86400",Vary:"Accept","Content-Signal":"search=yes, ai-train=no, ai-input=yes","X-Content-Signal":"search=yes, ai-train=no, ai-input=yes","x-markdown-tokens":h,Link:x}})}async function A(a){return z(a,!0)}async function B(a){return z(a,!1)}let C=new e.AppRouteRouteModule({definition:{kind:f.RouteKind.APP_ROUTE,page:"/api/markdown/route",pathname:"/api/markdown",filename:"route",bundlePath:"app/api/markdown/route"},distDir:".next",relativeProjectDir:"",resolvedPagePath:"/home/hacker/Documents/Projects/SaaS 2.0/tri-stack/web-dashboard/src/app/api/markdown/route.ts",nextConfigOutput:"standalone",userland:d}),{workAsyncStorage:D,workUnitAsyncStorage:E,serverHooks:F}=C;function G(){return(0,g.patchFetch)({workAsyncStorage:D,workUnitAsyncStorage:E})}async function H(a,b,c){var d;let e="/api/markdown/route";"/index"===e&&(e="/");let g=await C.prepare(a,b,{srcPage:e,multiZoneDraftMode:!1});if(!g)return b.statusCode=400,b.end("Bad Request"),null==c.waitUntil||c.waitUntil.call(c,Promise.resolve()),null;let{buildId:v,params:w,nextConfig:x,isDraftMode:y,prerenderManifest:z,routerServerContext:A,isOnDemandRevalidate:B,revalidateOnlyGenerated:D,resolvedPathname:E}=g,F=(0,j.normalizeAppPath)(e),G=!!z.routes[E]&&(C.isDev||(0,t.isRouteCacheOwner)(E,C.cacheOwner,z.routes[E])),H=!!(z.dynamicRoutes[F]||G);if(H&&!y){let a=z.dynamicRoutes[F];if(a&&!1===a.fallback&&!G)throw new s.NoFallbackError}let I=null;!H||C.isDev||y||(I="/index"===(I=E)?"/":I);let J=!0===C.isDev||!H,K=H&&!J,L=a.method||"GET",M=(0,i.getTracer)(),N=M.getActiveScopeSpan(),O={params:w,prerenderManifest:z,renderOpts:{experimental:{cacheComponents:!!x.experimental.cacheComponents,authInterrupts:!!x.experimental.authInterrupts},supportsDynamicResponse:J,incrementalCache:(0,h.getRequestMeta)(a,"incrementalCache"),cacheLifeProfiles:null==(d=x.experimental)?void 0:d.cacheLife,isRevalidate:K,waitUntil:c.waitUntil,onClose:a=>{b.on("close",a)},onAfterTaskError:void 0,onInstrumentationRequestError:(b,c,d)=>C.onRequestError(a,b,d,A)},sharedContext:{buildId:v}},P=new k.NodeNextRequest(a),Q=new k.NodeNextResponse(b),R=l.NextRequestAdapter.fromNodeNextRequest(P,(0,l.signalFromNodeResponse)(b));try{let d=async c=>C.handle(R,O).finally(()=>{if(!c)return;c.setAttributes({"http.status_code":b.statusCode,"next.rsc":!1});let d=M.getRootSpanAttributes();if(!d)return;if(d.get("next.span_type")!==m.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${d.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let e=d.get("next.route");if(e){let a=`${L} ${e}`;c.setAttributes({"next.route":e,"http.route":e,"next.span_name":a}),c.updateName(a)}else c.updateName(`${L} ${a.url}`)}),g=async g=>{var i,j;let k=async({previousCacheEntry:f})=>{try{if(!(0,h.getRequestMeta)(a,"minimalMode")&&B&&D&&!f)return b.statusCode=404,b.setHeader("x-nextjs-cache","REVALIDATED"),b.end("This page could not be found"),null;let e=await d(g);a.fetchMetrics=O.renderOpts.fetchMetrics;let i=O.renderOpts.pendingWaitUntil;i&&c.waitUntil&&(c.waitUntil(i),i=void 0);let j=O.renderOpts.collectedTags;if(!H)return await (0,o.I)(P,Q,e,O.renderOpts.pendingWaitUntil),null;{let a=await e.blob(),b=(0,p.toNodeOutgoingHttpHeaders)(e.headers);j&&(b[r.NEXT_CACHE_TAGS_HEADER]=j),!b["content-type"]&&a.type&&(b["content-type"]=a.type);let c=void 0!==O.renderOpts.collectedRevalidate&&!(O.renderOpts.collectedRevalidate>=r.INFINITE_CACHE)&&O.renderOpts.collectedRevalidate,d=void 0===O.renderOpts.collectedExpire||O.renderOpts.collectedExpire>=r.INFINITE_CACHE?void 0:O.renderOpts.collectedExpire;return{value:{kind:u.CachedRouteKind.APP_ROUTE,status:e.status,body:Buffer.from(await a.arrayBuffer()),headers:b},cacheControl:{revalidate:c,expire:d}}}}catch(b){throw(null==f?void 0:f.isStale)&&await C.onRequestError(a,b,{routerKind:"App Router",routePath:e,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:K,isOnDemandRevalidate:B})},A),b}},l=await C.handleResponse({req:a,nextConfig:x,cacheKey:I,routeKind:f.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:z,isRoutePPREnabled:!1,isOnDemandRevalidate:B,revalidateOnlyGenerated:D,responseGenerator:k,waitUntil:c.waitUntil});if(!H)return null;if((null==l||null==(i=l.value)?void 0:i.kind)!==u.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==l||null==(j=l.value)?void 0:j.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});(0,h.getRequestMeta)(a,"minimalMode")||b.setHeader("x-nextjs-cache",B?"REVALIDATED":l.isMiss?"MISS":l.isStale?"STALE":"HIT"),y&&b.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let m=(0,p.fromNodeOutgoingHttpHeaders)(l.value.headers);return(0,h.getRequestMeta)(a,"minimalMode")&&H||m.delete(r.NEXT_CACHE_TAGS_HEADER),!l.cacheControl||b.getHeader("Cache-Control")||m.get("Cache-Control")||m.set("Cache-Control",(0,q.getCacheControlHeader)(l.cacheControl)),await (0,o.I)(P,Q,new Response(l.value.body,{headers:m,status:l.value.status||200})),null};N?await g(N):await M.withPropagatedContext(a.headers,()=>M.trace(m.BaseServerSpan.handleRequest,{spanName:`${L} ${a.url}`,kind:i.SpanKind.SERVER,attributes:{"http.method":L,"http.target":a.url}},g))}catch(b){if(b instanceof s.NoFallbackError||await C.onRequestError(a,b,{routerKind:"App Router",routePath:F,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:K,isOnDemandRevalidate:B})}),H)throw b;return await (0,o.I)(P,Q,new Response(null,{status:500})),null}}},24429:()=>{},29294:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-async-storage.external.js")},33873:a=>{"use strict";a.exports=require("path")},44870:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},55511:a=>{"use strict";a.exports=require("crypto")},63033:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-unit-async-storage.external.js")},64749:()=>{},86439:a=>{"use strict";a.exports=require("next/dist/shared/lib/no-fallback-error.external")}};var b=require("../../../webpack-runtime.js");b.C(a);var c=b.X(0,[5769,9314],()=>b(b.s=22329));module.exports=c})();