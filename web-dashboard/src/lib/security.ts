/**
 * Edge/Server Security Module: WAF, Rate Limiter & Anti-Bruteforce Protection
 * Compatible with Next.js Middleware & App Router Route Handlers.
 */

const MAX_STORE_SIZE = 10000;

interface LoginFailureRecord {
  failures: number;
  lockoutCount: number;
  firstFailureAt: number;
  lockedUntil: number;
}

// Use globalThis so hot-reload / route handlers share state within the Node process
const globalSecurityState: {
  rateBuckets: Map<string, number[]>;
  loginFailures: Map<string, LoginFailureRecord>;
  wafBans: Map<string, { until: number; reason: string }>;
} = (globalThis as any).__vultacoreEdgeSecurity ??= {
  rateBuckets: new Map<string, number[]>(),
  loginFailures: new Map<string, LoginFailureRecord>(),
  wafBans: new Map<string, { until: number; reason: string }>(),
};

function trimMap<T>(map: Map<string, T>) {
  if (map.size > MAX_STORE_SIZE) {
    const deleteCount = map.size - MAX_STORE_SIZE + 500;
    let i = 0;
    for (const k of map.keys()) {
      map.delete(k);
      if (++i >= deleteCount) break;
    }
  }
}

export function extractClientIp(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip");
  const real = headers.get("x-real-ip");
  const xff = headers.get("x-forwarded-for");

  let ip =
    (cf && cf.trim()) ||
    (real && real.trim()) ||
    (xff && xff.split(",")[0].trim()) ||
    "127.0.0.1";

  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }
  return ip || "127.0.0.1";
}

function safeDecode(input: string): string {
  let curr = input;
  for (let i = 0; i < 3; i++) {
    try {
      const next = decodeURIComponent(curr.replace(/\+/g, " "));
      if (next === curr) break;
      curr = next;
    } catch {
      break;
    }
  }
  return curr;
}

const BAD_UA_REGEX =
  /(sqlmap|nikto|havij|acunetix|nessus|masscan|zgrab|dirbuster|gobuster|wpscan|nuclei|hydra|medusa|commix|xsser|wfuzz|ffuf|netsparker)/i;

const PROBE_PATH_REGEX =
  /(\/\.env(\b|$|\.)|\/\.git(\/|$)|\/\.htaccess|\/wp-admin|\/wp-login\.php|\/phpmyadmin|\/adminer|\/xmlrpc\.php|\/etc\/passwd|\/cgi-bin\/|\.(sql|bak|swp)$)/i;

const SQLI_REGEX_LIST = [
  /\bUNION\s+(?:ALL\s+)?SELECT\b/i,
  /(?:^|[\s'"`(\[])(?:OR|AND)\s+['"`]?\w+['"`]?\s*=\s*['"`]?\w+['"`]?(?:\s*--|\s*#|\s*\/\*|$|\s+(?:OR|AND)\b)/i,
  /['"`]\s*(?:OR|AND)\s+\d+\s*=\s*\d+/i,
  /;\s*(?:DROP|TRUNCATE|ALTER|DELETE\s+FROM|INSERT\s+INTO|EXEC(?:UTE)?|SHUTDOWN)\b/i,
  /\b(?:WAITFOR\s+DELAY|PG_SLEEP|BENCHMARK|EXTRACTVALUE|UPDATEXML|LOAD_FILE|XP_CMDSHELL)\s*\(/i,
  /\bSLEEP\s*\(\s*\d+(?:\.\d+)?\s*\)/i,
  /\bINFORMATION_SCHEMA\.(?:TABLES|COLUMNS|SCHEMATA)\b/i,
  /['"`]\s*--\s*(?:\s|$)/,
];

const XSS_TRAVERSAL_REGEX_LIST = [
  /\.\.[/\\]/,
  /%2e%2e[/\\%]/i,
  /\x00|%00/i,
  /<script\b[^>]*>/i,
  /javascript\s*:/i,
  /\bon(?:error|load|click|mouseover|focus)\s*=/i,
];

export function inspectEdgeRequest(params: {
  ip: string;
  pathname: string;
  search: string;
  userAgent: string;
}): { allowed: boolean; status?: number; reason?: string; retryAfter?: number } {
  const { ip, pathname, search, userAgent } = params;
  const lowerPath = pathname.toLowerCase();

  // Check active WAF ban
  const ban = globalSecurityState.wafBans.get(ip);
  if (ban) {
    if (Date.now() < ban.until) {
      return {
        allowed: false,
        status: 403,
        reason: ban.reason,
        retryAfter: Math.max(1, Math.ceil((ban.until - Date.now()) / 1000)),
      };
    }
    globalSecurityState.wafBans.delete(ip);
  }

  if (BAD_UA_REGEX.test(userAgent)) {
    globalSecurityState.wafBans.set(ip, {
      until: Date.now() + 15 * 60 * 1000,
      reason: "Automated scanner traffic blocked by firewall",
    });
    trimMap(globalSecurityState.wafBans);
    return { allowed: false, status: 403, reason: "Scanner User-Agent blocked" };
  }

  if (PROBE_PATH_REGEX.test(lowerPath)) {
    return { allowed: false, status: 403, reason: "Restricted path probe blocked" };
  }

  const decodedTarget = safeDecode(`${pathname}${search}`);
  for (const pat of XSS_TRAVERSAL_REGEX_LIST) {
    if (pat.test(decodedTarget)) {
      return { allowed: false, status: 403, reason: "Malicious URL/XSS payload blocked" };
    }
  }
  for (const pat of SQLI_REGEX_LIST) {
    if (pat.test(decodedTarget)) {
      globalSecurityState.wafBans.set(ip, {
        until: Date.now() + 15 * 60 * 1000,
        reason: "SQL injection attempt detected",
      });
      trimMap(globalSecurityState.wafBans);
      return { allowed: false, status: 403, reason: "SQL injection pattern blocked" };
    }
  }

  return { allowed: true };
}

export function inspectAuthPayload(email: unknown, password: unknown): {
  valid: boolean;
  reason?: string;
} {
  if (typeof email !== "string" || typeof password !== "string") {
    return { valid: false, reason: "Email and password must be valid text." };
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail || trimmedEmail.length > 254) {
    return { valid: false, reason: "Please enter a valid email address." };
  }

  if (password.length === 0 || password.length > 256) {
    return { valid: false, reason: "Invalid password length." };
  }

  if (trimmedEmail.includes("\0") || password.includes("\0")) {
    return { valid: false, reason: "Malformed characters detected in credentials." };
  }

  // Strict check against SQL injection / XSS in auth fields
  const combined = `${trimmedEmail} ${password}`;
  for (const pat of SQLI_REGEX_LIST) {
    if (pat.test(trimmedEmail) || pat.test(password)) {
      return { valid: false, reason: "Blocked suspicious SQL injection input." };
    }
  }

  if (/['"`<>\\;]/.test(trimmedEmail) || /--\s*$/.test(trimmedEmail)) {
    return { valid: false, reason: "Email contains invalid or unsafe characters." };
  }

  if (XSS_TRAVERSAL_REGEX_LIST.some((p) => p.test(combined))) {
    return { valid: false, reason: "Unsafe script/control characters blocked." };
  }

  // Standard email format verification
  const emailRegex = /^[^\s@"'`;<>]+@[^\s@"'`;<>]+\.[^\s@"'`;<>]{2,}$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { valid: false, reason: "Please enter a valid email address." };
  }

  return { valid: true };
}

export function checkSlidingRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): { allowed: boolean; limit: number; remaining: number; retryAfter: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  let timestamps = globalSecurityState.rateBuckets.get(bucketKey);

  if (!timestamps) {
    timestamps = [];
    globalSecurityState.rateBuckets.set(bucketKey, timestamps);
    trimMap(globalSecurityState.rateBuckets);
  }

  while (timestamps.length > 0 && timestamps[0] <= cutoff) {
    timestamps.shift();
  }

  if (timestamps.length >= limit) {
    const retryAfter = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
    return { allowed: false, limit, remaining: 0, retryAfter };
  }

  timestamps.push(now);
  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - timestamps.length),
    retryAfter: 0,
  };
}

const MAX_LOGIN_ATTEMPTS_PER_ACCOUNT = 5;
const MAX_LOGIN_ATTEMPTS_PER_IP = 10;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

export function checkLoginBruteForce(ip: string, email: string): {
  allowed: boolean;
  retryAfter: number;
  message?: string;
} {
  const now = Date.now();
  const accountKey = `acct:${ip}:${email.toLowerCase().trim()}`;
  const ipKey = `ip:${ip}`;

  for (const key of [accountKey, ipKey]) {
    const rec = globalSecurityState.loginFailures.get(key);
    if (rec && rec.lockedUntil > now) {
      const retryAfter = Math.max(1, Math.ceil((rec.lockedUntil - now) / 1000));
      return {
        allowed: false,
        retryAfter,
        message: `Too many failed login attempts. Account/IP locked for ${Math.ceil(retryAfter / 60)} minute(s) (${retryAfter}s).`,
      };
    }
  }

  return { allowed: true, retryAfter: 0 };
}

export function recordLoginFailure(ip: string, email: string): {
  locked: boolean;
  retryAfter: number;
  remainingAttempts: number;
} {
  const now = Date.now();
  const accountKey = `acct:${ip}:${email.toLowerCase().trim()}`;
  const ipKey = `ip:${ip}`;

  const updateKey = (key: string, maxAttempts: number) => {
    let rec = globalSecurityState.loginFailures.get(key);
    if (!rec || now - rec.firstFailureAt > FAILURE_WINDOW_MS) {
      rec = {
        failures: 1,
        lockoutCount: rec?.lockoutCount || 0,
        firstFailureAt: now,
        lockedUntil: 0,
      };
      globalSecurityState.loginFailures.set(key, rec);
      trimMap(globalSecurityState.loginFailures);
    } else {
      rec.failures += 1;
    }

    if (rec.failures >= maxAttempts) {
      rec.lockoutCount += 1;
      // Progressive lockout: 5 min -> 15 min
      const lockDurationMs = rec.lockoutCount >= 2 ? 15 * 60 * 1000 : 5 * 60 * 1000;
      rec.lockedUntil = now + lockDurationMs;
      rec.failures = 0; // reset counter for post-lockout window
      return {
        locked: true,
        retryAfter: Math.ceil(lockDurationMs / 1000),
        remainingAttempts: 0,
      };
    }

    return {
      locked: false,
      retryAfter: 0,
      remainingAttempts: Math.max(0, maxAttempts - rec.failures),
    };
  };

  const acctRes = updateKey(accountKey, MAX_LOGIN_ATTEMPTS_PER_ACCOUNT);
  const ipRes = updateKey(ipKey, MAX_LOGIN_ATTEMPTS_PER_IP);

  if (acctRes.locked || ipRes.locked) {
    return {
      locked: true,
      retryAfter: Math.max(acctRes.retryAfter, ipRes.retryAfter),
      remainingAttempts: 0,
    };
  }

  return {
    locked: false,
    retryAfter: 0,
    remainingAttempts: Math.min(acctRes.remainingAttempts, ipRes.remainingAttempts),
  };
}

export function resetLoginFailures(ip: string, email: string): void {
  const accountKey = `acct:${ip}:${email.toLowerCase().trim()}`;
  globalSecurityState.loginFailures.delete(accountKey);
  globalSecurityState.loginFailures.delete(`ip:${ip}`);
}

