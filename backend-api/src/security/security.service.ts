import { Injectable, Logger } from '@nestjs/common';
import { Request } from 'express';

export interface SecurityEvent {
  id: string;
  ts: string;
  type: 'WAF_BLOCK' | 'RATE_LIMIT' | 'BRUTE_FORCE' | 'AUTO_BAN' | 'MANUAL_BAN';
  rule: string;
  ip: string;
  method?: string;
  path?: string;
  detail?: string;
}

interface StrikeEntry {
  strikes: number;
  firstStrikeAt: number;
}

interface BanEntry {
  until: number;
  reason: string;
  strikes: number;
  bannedAt: string;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfter: number;
}

@Injectable()
export class SecurityService {
  private readonly logger = new Logger(SecurityService.name);

  private readonly MAX_MAP_SIZE = 10000;
  private readonly EVENT_LIMIT = 500;

  private readonly rateBuckets = new Map<string, number[]>();
  private readonly strikeMap = new Map<string, StrikeEntry>();
  private readonly authFailureMap = new Map<string, StrikeEntry>();
  private readonly banMap = new Map<string, BanEntry>();
  private readonly events: SecurityEvent[] = [];

  private totalBlocked = 0;
  private totalRateLimited = 0;
  private totalBruteForceBlocked = 0;

  private readonly BAD_USER_AGENTS = [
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

  private readonly BLOCKED_PROBE_PATHS = [
    /\/\.env(\b|$|\.)/i,
    /\/\.git(\/|$)/i,
    /\/\.svn(\/|$)/i,
    /\/\.htaccess/i,
    /\/\.htpasswd/i,
    /\/wp-admin(\/|$)/i,
    /\/wp-login\.php/i,
    /\/phpmyadmin/i,
    /\/adminer/i,
    /\/xmlrpc\.php/i,
    /\/etc\/passwd/i,
    /\/proc\/self/i,
    /\/cgi-bin\//i,
    /\.(sql|bak|old|orig|swp)$/i,
  ];

  private readonly PATH_TRAVERSAL_PATTERNS = [
    /\.\.[/\\]/,
    /%2e%2e[/\\%]/i,
    /\x00/,
    /%00/i,
  ];

  private readonly SQLI_PATTERNS = [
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

  private readonly STRICT_SQLI_PATTERNS = [
    ...this.SQLI_PATTERNS,
    /['"`]\s*;\s*--/,
    /['"`]\s*OR\s+/i,
    /--\s*$/,
    /#\s*$/,
    /\b(?:SELECT|UNION|DROP|INSERT|DELETE|UPDATE)\b.*\b(?:FROM|INTO|WHERE|TABLE|USERS)\b/i,
  ];

  private readonly XSS_PATTERNS = [
    /<script\b[^>]*>/i,
    /<\/script>/i,
    /javascript\s*:/i,
    /vbscript\s*:/i,
    /\bon(?:error|load|click|mouseover|focus|submit|input)\s*=/i,
    /<iframe\b[^>]*src\s*=/i,
  ];

  private readonly CMD_INJECTION_PATTERNS = [
    /(?:;|\|\||&&)\s*(?:cat|ls|id|whoami|uname|wget|curl|nc|bash|sh|python|perl|ruby|php)\b/i,
    /\$\(\s*(?:cat|id|whoami|curl|wget|bash|sh)\b/i,
  ];

  private readonly PROTOTYPE_POLLUTION_KEYS = new Set([
    '__proto__',
    'constructor',
    'prototype',
  ]);

  private trimMap<T>(map: Map<string, T>): void {
    if (map.size > this.MAX_MAP_SIZE) {
      const removeCount = map.size - this.MAX_MAP_SIZE + 500;
      let removed = 0;
      for (const k of map.keys()) {
        map.delete(k);
        removed++;
        if (removed >= removeCount) break;
      }
    }
  }

  getClientIp(req: Request): string {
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
      raw = req.ip || req.socket?.remoteAddress || '127.0.0.1';
    }

    if (raw.startsWith('::ffff:')) {
      raw = raw.slice(7);
    }
    return raw || '127.0.0.1';
  }

  safeDecode(value: string): string {
    let current = value;
    for (let i = 0; i < 3; i++) {
      try {
        const decoded = decodeURIComponent(current.replace(/\+/g, ' '));
        if (decoded === current) break;
        current = decoded;
      } catch {
        break;
      }
    }
    return current;
  }

  isBadUserAgent(ua: string): boolean {
    if (!ua) return false;
    return this.BAD_USER_AGENTS.some((p) => p.test(ua));
  }

  isBlockedProbePath(path: string): boolean {
    if (!path) return false;
    return this.BLOCKED_PROBE_PATHS.some((p) => p.test(path));
  }

  inspectString(
    str: string,
    opts: { strictSql?: boolean; checkCmd?: boolean } = {},
  ): { rule: string; severity: 'high' | 'medium' } | null {
    if (!str || typeof str !== 'string') return null;

    for (const pat of this.PATH_TRAVERSAL_PATTERNS) {
      if (pat.test(str)) return { rule: 'PATH_TRAVERSAL', severity: 'high' };
    }

    const sqlPatterns = opts.strictSql
      ? this.STRICT_SQLI_PATTERNS
      : this.SQLI_PATTERNS;
    for (const pat of sqlPatterns) {
      if (pat.test(str)) return { rule: 'SQL_INJECTION', severity: 'high' };
    }

    for (const pat of this.XSS_PATTERNS) {
      if (pat.test(str)) return { rule: 'XSS_ATTACK', severity: 'medium' };
    }

    if (opts.checkCmd !== false) {
      for (const pat of this.CMD_INJECTION_PATTERNS) {
        if (pat.test(str)) return { rule: 'CMD_INJECTION', severity: 'high' };
      }
    }

    return null;
  }

  inspectValue(
    value: any,
    opts: { strictSql?: boolean; checkCmd?: boolean } = {},
    depth = 0,
  ): { rule: string; severity: 'high' | 'medium' } | null {
    if (depth > 10) return { rule: 'EXCESSIVE_NESTING', severity: 'medium' };
    if (value === null || value === undefined) return null;

    if (typeof value === 'string') {
      return this.inspectString(value, opts);
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        const hit = this.inspectValue(item, opts, depth + 1);
        if (hit) return hit;
      }
      return null;
    }

    if (typeof value === 'object') {
      for (const key of Object.keys(value)) {
        if (this.PROTOTYPE_POLLUTION_KEYS.has(key)) {
          return { rule: 'PROTOTYPE_POLLUTION', severity: 'high' };
        }
        const isIdentityField = [
          'email',
          'username',
          'id',
          'userId',
          'slug',
          'planName',
          'key',
        ].includes(key);
        const fieldOpts = {
          ...opts,
          strictSql: Boolean(opts.strictSql || isIdentityField),
        };
        const keyHit = this.inspectString(key, fieldOpts);
        if (keyHit) return keyHit;

        const valHit = this.inspectValue(value[key], fieldOpts, depth + 1);
        if (valHit) return valHit;
      }
    }

    return null;
  }

  isIpBanned(ip: string): BanEntry | null {
    const entry = this.banMap.get(ip);
    if (!entry) return null;
    if (Date.now() > entry.until) {
      this.banMap.delete(ip);
      return null;
    }
    return entry;
  }

  banIp(ip: string, reason: string, durationMs = 15 * 60 * 1000, strikes = 1): void {
    this.banMap.set(ip, {
      until: Date.now() + durationMs,
      reason,
      strikes,
      bannedAt: new Date().toISOString(),
    });
    this.trimMap(this.banMap);
    this.recordEvent({
      type: 'MANUAL_BAN',
      rule: 'IP_BAN',
      ip,
      detail: reason,
    });
    this.logger.warn(`Banned IP ${ip} for ${Math.round(durationMs / 60000)}m: ${reason}`);
  }

  unbanIp(ip: string): boolean {
    const existed = this.banMap.delete(ip);
    this.strikeMap.delete(ip);
    this.authFailureMap.delete(ip);
    return existed;
  }

  recordStrike(ip: string, rule: string, weight = 1, reqInfo?: { method?: string; path?: string }): void {
    this.totalBlocked++;
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const current = this.strikeMap.get(ip);

    this.recordEvent({
      type: 'WAF_BLOCK',
      rule,
      ip,
      method: reqInfo?.method,
      path: reqInfo?.path,
    });

    if (!current || now - current.firstStrikeAt > windowMs) {
      this.strikeMap.set(ip, { strikes: weight, firstStrikeAt: now });
      this.trimMap(this.strikeMap);
    } else {
      current.strikes += weight;
      if (current.strikes >= 4) {
        const banMs = 15 * 60 * 1000;
        this.banMap.set(ip, {
          until: now + banMs,
          reason: `Auto-banned by firewall after repeated threats (${rule})`,
          strikes: current.strikes,
          bannedAt: new Date().toISOString(),
        });
        this.trimMap(this.banMap);
        this.strikeMap.delete(ip);
        this.recordEvent({
          type: 'AUTO_BAN',
          rule,
          ip,
          detail: `Auto-banned for 15 minutes (${current.strikes} strikes)`,
        });
        this.logger.warn(`🛡️ Auto-banned IP ${ip} after repeated ${rule} violations`);
      }
    }
  }

  recordAuthFailure(ip: string, path: string, statusCode: number): void {
    const now = Date.now();
    const windowMs = 5 * 60 * 1000;
    const current = this.authFailureMap.get(ip);

    if (!current || now - current.firstStrikeAt > windowMs) {
      this.authFailureMap.set(ip, { strikes: 1, firstStrikeAt: now });
      this.trimMap(this.authFailureMap);
    } else {
      current.strikes += 1;
      if (current.strikes >= 12) {
        this.totalBruteForceBlocked++;
        this.banMap.set(ip, {
          until: now + 15 * 60 * 1000,
          reason: `Repeated unauthorized/bruteforce attempts (${current.strikes} x HTTP ${statusCode})`,
          strikes: current.strikes,
          bannedAt: new Date().toISOString(),
        });
        this.trimMap(this.banMap);
        this.authFailureMap.delete(ip);
        this.recordEvent({
          type: 'BRUTE_FORCE',
          rule: `AUTH_FAIL_${statusCode}`,
          ip,
          path,
          detail: 'Auto-banned for 15 minutes due to repeated auth failures',
        });
        this.logger.warn(`🛡️ Brute-force lockout triggered for IP ${ip} on ${path}`);
      }
    }
  }

  checkRateLimit(bucketKey: string, limit: number, windowMs: number, ip?: string, path?: string): RateLimitResult {
    const now = Date.now();
    const cutoff = now - windowMs;

    let timestamps = this.rateBuckets.get(bucketKey);
    if (!timestamps) {
      timestamps = [];
      this.rateBuckets.set(bucketKey, timestamps);
      this.trimMap(this.rateBuckets);
    }

    while (timestamps.length > 0 && timestamps[0] <= cutoff) {
      timestamps.shift();
    }

    const remaining = Math.max(0, limit - timestamps.length - 1);
    const resetAt =
      timestamps.length > 0
        ? Math.ceil((timestamps[0] + windowMs) / 1000)
        : Math.ceil((now + windowMs) / 1000);

    if (timestamps.length >= limit) {
      const retryAfter = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
      this.totalRateLimited++;
      if (ip) {
        this.recordEvent({
          type: 'RATE_LIMIT',
          rule: 'RATE_LIMIT_EXCEEDED',
          ip,
          path,
          detail: `Limit ${limit}/${Math.round(windowMs / 1000)}s exceeded`,
        });
      }
      return { allowed: false, limit, remaining: 0, resetAt, retryAfter };
    }

    timestamps.push(now);
    return { allowed: true, limit, remaining, resetAt, retryAfter: 0 };
  }

  private recordEvent(event: Omit<SecurityEvent, 'id' | 'ts'>): void {
    this.events.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ts: new Date().toISOString(),
      ...event,
    });
    if (this.events.length > this.EVENT_LIMIT) {
      this.events.length = this.EVENT_LIMIT;
    }
  }

  getStats() {
    const now = Date.now();
    const activeBans: Array<{ ip: string; reason: string; remainingSeconds: number; bannedAt: string }> = [];
    for (const [ip, ban] of this.banMap.entries()) {
      if (ban.until > now) {
        activeBans.push({
          ip,
          reason: ban.reason,
          remainingSeconds: Math.ceil((ban.until - now) / 1000),
          bannedAt: ban.bannedAt,
        });
      } else {
        this.banMap.delete(ip);
      }
    }

    return {
      status: 'active',
      totalBlocked: this.totalBlocked,
      totalRateLimited: this.totalRateLimited,
      totalBruteForceBlocked: this.totalBruteForceBlocked,
      activeBansCount: activeBans.length,
      activeBans,
      recentEvents: this.events.slice(0, 100),
    };
  }
}

