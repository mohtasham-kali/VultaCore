/**
 * VultaCore Edge Web Application Firewall (WAF), Rate Limiter & Anti-Bruteforce Engine
 * Zero external dependencies — built purely on Node.js built-ins for server.js master proxy.
 */

const MAX_MAP_ENTRIES = 10000;
const EVENT_LOG_LIMIT = 300;

// Rate limit buckets: key -> number[] (timestamps in ms)
const rateBuckets = new Map();
// IP strike tracker: ip -> { strikes: number, firstStrikeAt: number }
const strikeMap = new Map();
// Temporary IP ban list: ip -> { until: number, reason: string, strikes: number }
const banMap = new Map();
// Security events ring buffer
const securityEvents = [];

let totalBlocked = 0;
let totalRateLimited = 0;

function trimMapIfNeeded(map) {
    if (map.size > MAX_MAP_ENTRIES) {
        const toDelete = map.size - MAX_MAP_ENTRIES + 500;
        let count = 0;
        for (const k of map.keys()) {
            map.delete(k);
            count++;
            if (count >= toDelete) break;
        }
    }
}

function getClientIp(req) {
    const cf = req.headers['cf-connecting-ip'];
    const realIp = req.headers['x-real-ip'];
    const xff = req.headers['x-forwarded-for'];
    let raw = '';
    if (typeof cf === 'string' && cf.trim()) {
        raw = cf.trim();
    } else if (typeof realIp === 'string' && realIp.trim()) {
        raw = realIp.trim();
    } else if (typeof xff === 'string' && xff.trim()) {
        raw = xff.split(',')[0].trim();
    } else {
        raw = req.socket?.remoteAddress || '127.0.0.1';
    }
    if (raw.startsWith('::ffff:')) {
        raw = raw.slice(7);
    }
    return raw || '127.0.0.1';
}

function safeDecode(value) {
    if (!value || typeof value !== 'string') return '';
    let current = value;
    for (let i = 0; i < 3; i++) {
        try {
            const decoded = decodeURIComponent(current.replace(/\+/g, ' '));
            if (decoded === current) break;
            current = decoded;
        } catch (_) {
            break;
        }
    }
    return current;
}

const BAD_USER_AGENTS = [
    /sqlmap/i,
    /nikto/i,
    /havij/i,
    /acunetix/i,
    /nessus/i,
    /masscan/i,
    /zgrab/i,
    /dirbuster/i,
    /gobuster/i,
    /wpscan/i,
    /nuclei/i,
    /hydra/i,
    /medusa/i,
    /commix/i,
    /xsser/i,
    /wfuzz/i,
    /ffuf/i,
    /netsparker/i,
    /appscan/i,
];

const BLOCKED_PROBE_PATHS = [
    /\/\.env(\b|$|\.)/i,
    /\/\.git(\/|$)/i,
    /\/\.svn(\/|$)/i,
    /\/\.htaccess/i,
    /\/\.htpasswd/i,
    /\/wp-admin(\/|$)/i,
    /\/wp-login\.php/i,
    /\/wp-content(\/|$)/i,
    /\/xmlrpc\.php/i,
    /\/phpmyadmin/i,
    /\/pma(\/|$)/i,
    /\/adminer/i,
    /\/cgi-bin\//i,
    /\/etc\/passwd/i,
    /\/proc\/self/i,
    /\/actuator(\/|$)/i,
    /\.(sql|bak|old|orig|swp|DS_Store)$/i,
];

const PATH_TRAVERSAL_PATTERNS = [
    /\.\.[/\\]/,
    /%2e%2e[/\\%]/i,
    /\x00/,
    /%00/i,
];

// High-confidence SQL Injection patterns
const SQLI_PATTERNS = [
    /\bUNION\s+(?:ALL\s+)?SELECT\b/i,
    /(?:^|[\s'"`(\[])(?:OR|AND)\s+['"`]?\w+['"`]?\s*=\s*['"`]?\w+['"`]?(?:\s*--|\s*#|\s*\/\*|$|\s+(?:OR|AND)\b)/i,
    /['"`]\s*(?:OR|AND)\s+\d+\s*=\s*\d+/i,
    /['"`]\s*(?:OR|AND)\s+['"`][a-z0-9_]+['"`]\s*=\s*['"`][a-z0-9_]+['"`]/i,
    /;\s*(?:DROP|TRUNCATE|ALTER|DELETE\s+FROM|INSERT\s+INTO|EXEC(?:UTE)?|SHUTDOWN|CREATE\s+(?:TABLE|USER|DATABASE))\b/i,
    /\b(?:WAITFOR\s+DELAY|PG_SLEEP|BENCHMARK|EXTRACTVALUE|UPDATEXML|LOAD_FILE|XP_CMDSHELL)\s*\(/i,
    /\bSLEEP\s*\(\s*\d+(?:\.\d+)?\s*\)/i,
    /\bINFORMATION_SCHEMA\.(?:TABLES|COLUMNS|SCHEMATA|ROUTINES)\b/i,
    /\bINTO\s+(?:OUT|DUMP)FILE\b/i,
    /['"`]\s*--\s*(?:\s|$)/,
    /\/\*![0-9]*\s*(?:SELECT|UNION|OR|AND|DROP)/i,
];

// Strict SQLi for login/email/ID fields (no valid email or identifier has quotes + SQL ops)
const STRICT_AUTH_SQLI_PATTERNS = [
    ...SQLI_PATTERNS,
    /['"`]\s*;\s*--/,
    /['"`]\s*OR\s+/i,
    /--\s*$/,
    /#\s*$/,
    /\b(?:SELECT|UNION|DROP|INSERT|DELETE|UPDATE)\b.*\b(?:FROM|INTO|WHERE|TABLE|USERS)\b/i,
];

const XSS_PATTERNS = [
    /<script\b[^>]*>/i,
    /<\/script>/i,
    /javascript\s*:/i,
    /vbscript\s*:/i,
    /\bon(?:error|load|click|mouseover|focus|submit|input)\s*=/i,
    /<iframe\b[^>]*src\s*=/i,
];

const CMD_INJECTION_PATTERNS = [
    /(?:;|\|\||&&)\s*(?:cat|ls|id|whoami|uname|wget|curl|nc|bash|sh|python|perl|ruby|php)\b/i,
    /\$\(\s*(?:cat|id|whoami|curl|wget|bash|sh)\b/i,
];

const PROTOTYPE_POLLUTION_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function recordEvent(event) {
    securityEvents.unshift({
        ts: new Date().toISOString(),
        ...event,
    });
    if (securityEvents.length > EVENT_LOG_LIMIT) {
        securityEvents.length = EVENT_LOG_LIMIT;
    }
}

function addStrike(ip, reason, weight = 1) {
    const now = Date.now();
    const windowMs = 10 * 60 * 1000; // 10 minutes
    const entry = strikeMap.get(ip);

    if (!entry || now - entry.firstStrikeAt > windowMs) {
        strikeMap.set(ip, { strikes: weight, firstStrikeAt: now });
        trimMapIfNeeded(strikeMap);
    } else {
        entry.strikes += weight;
        if (entry.strikes >= 4) {
            // Auto-ban for 15 minutes
            const banMs = 15 * 60 * 1000;
            banMap.set(ip, {
                until: now + banMs,
                reason: `Auto-banned after repeated violations (${reason})`,
                strikes: entry.strikes,
            });
            trimMapIfNeeded(banMap);
            strikeMap.delete(ip);
            recordEvent({ type: 'AUTO_BAN', ip, reason, durationMin: 15 });
        }
    }
}

function isIpBanned(ip) {
    const ban = banMap.get(ip);
    if (!ban) return null;
    if (Date.now() > ban.until) {
        banMap.delete(ip);
        return null;
    }
    return ban;
}

function checkRateLimit(bucketKey, limit, windowMs) {
    const now = Date.now();
    const cutoff = now - windowMs;
    let timestamps = rateBuckets.get(bucketKey);
    if (!timestamps) {
        timestamps = [];
        rateBuckets.set(bucketKey, timestamps);
        trimMapIfNeeded(rateBuckets);
    }

    // Prune timestamps outside sliding window
    while (timestamps.length > 0 && timestamps[0] <= cutoff) {
        timestamps.shift();
    }

    const remaining = Math.max(0, limit - timestamps.length - 1);
    const resetAt = timestamps.length > 0 ? Math.ceil((timestamps[0] + windowMs) / 1000) : Math.ceil((now + windowMs) / 1000);

    if (timestamps.length >= limit) {
        const retryAfter = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
        return { allowed: false, limit, remaining: 0, resetAt, retryAfter };
    }

    timestamps.push(now);
    return { allowed: true, limit, remaining, resetAt, retryAfter: 0 };
}

function inspectString(str, { strictSql = false, checkCmd = true } = {}) {
    if (!str || typeof str !== 'string') return null;

    for (const pat of PATH_TRAVERSAL_PATTERNS) {
        if (pat.test(str)) return { rule: 'PATH_TRAVERSAL', severity: 'high' };
    }

    const sqlList = strictSql ? STRICT_AUTH_SQLI_PATTERNS : SQLI_PATTERNS;
    for (const pat of sqlList) {
        if (pat.test(str)) return { rule: 'SQL_INJECTION', severity: 'high' };
    }

    for (const pat of XSS_PATTERNS) {
        if (pat.test(str)) return { rule: 'XSS_ATTACK', severity: 'medium' };
    }

    if (checkCmd) {
        for (const pat of CMD_INJECTION_PATTERNS) {
            if (pat.test(str)) return { rule: 'CMD_INJECTION', severity: 'high' };
        }
    }

    return null;
}

function inspectObject(obj, opts = {}, depth = 0) {
    if (depth > 10) return { rule: 'EXCESSIVE_NESTING', severity: 'medium' };
    if (obj === null || obj === undefined) return null;

    if (typeof obj === 'string') {
        return inspectString(obj, opts);
    }

    if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) {
            const hit = inspectObject(obj[i], opts, depth + 1);
            if (hit) return hit;
        }
        return null;
    }

    if (typeof obj === 'object') {
        const keys = Object.keys(obj);
        for (const k of keys) {
            if (PROTOTYPE_POLLUTION_KEYS.has(k)) {
                return { rule: 'PROTOTYPE_POLLUTION', severity: 'high' };
            }
            const fieldOpts = {
                ...opts,
                // Strict SQL inspection on auth/email/identity fields
                strictSql: opts.strictSql || ['email', 'username', 'id', 'userId', 'slug', 'planName'].includes(k),
            };
            const keyHit = inspectString(k, fieldOpts);
            if (keyHit) return keyHit;

            const valHit = inspectObject(obj[k], fieldOpts, depth + 1);
            if (valHit) return valHit;
        }
    }
    return null;
}

function applySecurityHeaders(res, isApi = false) {
    try {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', isApi ? 'DENY' : 'SAMEORIGIN');
        res.setHeader('X-XSS-Protection', '1; mode=block');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        res.removeHeader('X-Powered-By');
    } catch (_) { }
}

/**
 * Inspect incoming request (headers, URL, query, rate limit).
 * Returns { allowed: boolean, statusCode?, body?, headers? }
 */
function inspectRequestHead(req) {
    const ip = getClientIp(req);
    const rawUrl = req.url || '/';
    const cleanPath = rawUrl.split('?')[0].toLowerCase();
    const isStaticAsset =
        cleanPath.startsWith('/_next/static/') ||
        cleanPath.startsWith('/downloads/') ||
        /\.(png|jpg|jpeg|gif|svg|ico|webp|woff2?|css|js|map)$/i.test(cleanPath);

    if (isStaticAsset) {
        return { allowed: true, ip, skipBodyInspection: true, isStatic: true };
    }

    // 1. Check temporary IP ban
    const activeBan = isIpBanned(ip);
    if (activeBan) {
        totalBlocked++;
        const retryAfter = Math.max(1, Math.ceil((activeBan.until - Date.now()) / 1000));
        return {
            allowed: false,
            ip,
            statusCode: 403,
            headers: {
                'Content-Type': 'application/json',
                'Retry-After': String(retryAfter),
            },
            body: JSON.stringify({
                statusCode: 403,
                error: 'Forbidden',
                message: `Access temporarily blocked by VultaCore Firewall: ${activeBan.reason}`,
                retryAfter,
            }),
        };
    }

    // 2. Scanner / exploit User-Agent detection
    const ua = String(req.headers['user-agent'] || '');
    for (const pat of BAD_USER_AGENTS) {
        if (pat.test(ua)) {
            totalBlocked++;
            addStrike(ip, 'MALICIOUS_SCANNER_UA', 3);
            recordEvent({ type: 'WAF_BLOCK', rule: 'SCANNER_UA', ip, method: req.method, path: cleanPath, ua: ua.slice(0, 80) });
            return {
                allowed: false,
                ip,
                statusCode: 403,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ statusCode: 403, error: 'Forbidden', message: 'Automated security scanner traffic is blocked.' }),
            };
        }
    }

    // 3. Sensitive / exploit path probe detection
    for (const pat of BLOCKED_PROBE_PATHS) {
        if (pat.test(cleanPath)) {
            totalBlocked++;
            addStrike(ip, 'SENSITIVE_PATH_PROBE', 2);
            recordEvent({ type: 'WAF_BLOCK', rule: 'PATH_PROBE', ip, method: req.method, path: cleanPath });
            return {
                allowed: false,
                ip,
                statusCode: 403,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ statusCode: 403, error: 'Forbidden', message: 'Access to restricted path denied.' }),
            };
        }
    }

    // 4. URL & Query String WAF inspection
    const decodedUrl = safeDecode(rawUrl);
    const urlHit = inspectString(decodedUrl, { strictSql: true, checkCmd: true });
    if (urlHit) {
        totalBlocked++;
        addStrike(ip, urlHit.rule, urlHit.severity === 'high' ? 2 : 1);
        recordEvent({ type: 'WAF_BLOCK', rule: urlHit.rule, ip, method: req.method, path: cleanPath });
        return {
            allowed: false,
            ip,
            statusCode: 403,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                statusCode: 403,
                error: 'Forbidden',
                message: `Request blocked by VultaCore Firewall (${urlHit.rule}).`,
            }),
        };
    }

    // 5. Tiered Rate Limiting
    const isAuthEndpoint = cleanPath.startsWith('/api/auth') || (cleanPath === '/auth' && req.method === 'POST');
    const isApi = cleanPath.startsWith('/api/');

    let limit = 240;
    let windowMs = 60 * 1000;
    let scope = 'general';

    if (isAuthEndpoint) {
        limit = 15;
        windowMs = 5 * 60 * 1000; // max 15 auth attempts per 5 min per IP at edge
        scope = 'auth';
    } else if (isApi) {
        limit = 120;
        windowMs = 60 * 1000; // max 120 API calls per minute per IP
        scope = 'api';
    }

    const rl = checkRateLimit(`${scope}:${ip}`, limit, windowMs);
    const rateHeaders = {
        'X-RateLimit-Limit': String(rl.limit),
        'X-RateLimit-Remaining': String(rl.remaining),
        'X-RateLimit-Reset': String(rl.resetAt),
    };

    if (!rl.allowed) {
        totalRateLimited++;
        addStrike(ip, `RATE_LIMIT_${scope.toUpperCase()}`, 1);
        recordEvent({ type: 'RATE_LIMIT', scope, ip, method: req.method, path: cleanPath });
        return {
            allowed: false,
            ip,
            statusCode: 429,
            headers: {
                'Content-Type': 'application/json',
                'Retry-After': String(rl.retryAfter),
                ...rateHeaders,
            },
            body: JSON.stringify({
                statusCode: 429,
                error: 'Too Many Requests',
                message: `Rate limit exceeded. Please wait ${rl.retryAfter} seconds before trying again.`,
                retryAfter: rl.retryAfter,
            }),
        };
    }

    // Skip body buffering for raw webhook HMAC routes & file uploads
    const skipBodyInspection =
        cleanPath.startsWith('/api/webhook') ||
        cleanPath.startsWith('/api/billing/webhook') ||
        cleanPath.startsWith('/api/download') ||
        req.method === 'GET' ||
        req.method === 'HEAD' ||
        req.method === 'OPTIONS';

    return { allowed: true, ip, rateHeaders, skipBodyInspection, isAuthEndpoint };
}

/**
 * Inspect buffered JSON or form body for SQLi / XSS / Prototype Pollution / Oversized payloads.
 */
function inspectBody(rawBuffer, contentType, ip, reqMethod, cleanPath, isAuthEndpoint) {
    if (!rawBuffer || rawBuffer.length === 0) return { allowed: true };

    const str = rawBuffer.toString('utf8');
    const ct = (contentType || '').toLowerCase();

    // Never allow raw null bytes in text/json payloads
    if (str.includes('\0')) {
        totalBlocked++;
        addStrike(ip, 'NULL_BYTE_PAYLOAD', 2);
        recordEvent({ type: 'WAF_BLOCK', rule: 'NULL_BYTE', ip, method: reqMethod, path: cleanPath });
        return {
            allowed: false,
            statusCode: 400,
            message: 'Malformed request payload blocked by firewall.',
        };
    }

    // Exempt free-form code discussion payloads on Dev/Cyber forum posts and AI bot prompts
    // from aggressive SQL keyword matching, while STILL blocking active exploit patterns & prototype pollution.
    const isCodeDiscussionEndpoint =
        cleanPath.startsWith('/api/forum') ||
        (cleanPath.startsWith('/api/bots/') && cleanPath.endsWith('/execute'));

    if (ct.includes('application/json')) {
        try {
            // Protect against raw JSON "__proto__" keys before JSON.parse
            if (/"__proto__"\s*:|"constructor"\s*:\s*\{.*"prototype"/i.test(str)) {
                totalBlocked++;
                addStrike(ip, 'PROTOTYPE_POLLUTION', 3);
                recordEvent({ type: 'WAF_BLOCK', rule: 'PROTOTYPE_POLLUTION', ip, method: reqMethod, path: cleanPath });
                return {
                    allowed: false,
                    statusCode: 403,
                    message: 'Request blocked by VultaCore Firewall (PROTOTYPE_POLLUTION).',
                };
            }
            const parsed = JSON.parse(str);
            const hit = inspectObject(parsed, {
                strictSql: isAuthEndpoint || !isCodeDiscussionEndpoint,
                checkCmd: !isCodeDiscussionEndpoint,
            });
            if (hit) {
                totalBlocked++;
                addStrike(ip, hit.rule, hit.severity === 'high' ? 2 : 1);
                recordEvent({ type: 'WAF_BLOCK', rule: hit.rule, ip, method: reqMethod, path: cleanPath });
                return {
                    allowed: false,
                    statusCode: 403,
                    message: `Request blocked by VultaCore Firewall (${hit.rule}).`,
                };
            }
        } catch (_) {
            // Invalid JSON on a JSON content-type
            return {
                allowed: false,
                statusCode: 400,
                message: 'Invalid JSON payload.',
            };
        }
    } else if (ct.includes('application/x-www-form-urlencoded')) {
        const decoded = safeDecode(str);
        const hit = inspectString(decoded, { strictSql: true, checkCmd: true });
        if (hit) {
            totalBlocked++;
            addStrike(ip, hit.rule, hit.severity === 'high' ? 2 : 1);
            recordEvent({ type: 'WAF_BLOCK', rule: hit.rule, ip, method: reqMethod, path: cleanPath });
            return {
                allowed: false,
                statusCode: 403,
                message: `Request blocked by VultaCore Firewall (${hit.rule}).`,
            };
        }
    }

    return { allowed: true };
}

function getFirewallStats() {
    const activeBans = [];
    const now = Date.now();
    for (const [ip, ban] of banMap.entries()) {
        if (ban.until > now) {
            activeBans.push({
                ip,
                reason: ban.reason,
                remainingSeconds: Math.ceil((ban.until - now) / 1000),
            });
        } else {
            banMap.delete(ip);
        }
    }
    return {
        totalBlocked,
        totalRateLimited,
        activeBansCount: activeBans.length,
        activeBans,
        recentEvents: securityEvents.slice(0, 50),
    };
}

module.exports = {
    getClientIp,
    applySecurityHeaders,
    inspectRequestHead,
    inspectBody,
    getFirewallStats,
    banMap,
};

