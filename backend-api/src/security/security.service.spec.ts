import { SecurityService } from './security.service';

describe('SecurityService (Firewall & Rate Limiter)', () => {
  let service: SecurityService;

  beforeEach(() => {
    service = new SecurityService();
  });

  describe('SQL Injection & Attack Detection', () => {
    it('blocks classic SQLi OR 1=1 payloads', () => {
      expect(service.inspectString("' OR '1'='1", { strictSql: true })).toEqual({
        rule: 'SQL_INJECTION',
        severity: 'high',
      });
      expect(service.inspectString("admin'--", { strictSql: true })).toEqual({
        rule: 'SQL_INJECTION',
        severity: 'high',
      });
    });

    it('blocks UNION SELECT and stacked SQL queries', () => {
      expect(
        service.inspectString('1 UNION ALL SELECT username, password FROM users', {
          strictSql: true,
        }),
      ).toEqual({
        rule: 'SQL_INJECTION',
        severity: 'high',
      });
      expect(service.inspectString('foo; DROP TABLE user;--')).toEqual({
        rule: 'SQL_INJECTION',
        severity: 'high',
      });
      expect(service.inspectString('1; SELECT PG_SLEEP(5)--')).toEqual({
        rule: 'SQL_INJECTION',
        severity: 'high',
      });
    });

    it('blocks XSS, path traversal, and prototype pollution', () => {
      expect(service.inspectString('<script>alert(1)</script>')).toEqual({
        rule: 'XSS_ATTACK',
        severity: 'medium',
      });
      expect(service.inspectString('../../etc/passwd')).toEqual({
        rule: 'PATH_TRAVERSAL',
        severity: 'high',
      });
      const protoPayload = JSON.parse('{"__proto__": {"isAdmin": true}}');
      expect(service.inspectValue(protoPayload)).toEqual({
        rule: 'PROTOTYPE_POLLUTION',
        severity: 'high',
      });
    });

    it('detects scanner User-Agents and probe paths', () => {
      expect(service.isBadUserAgent('sqlmap/1.7.11')).toBe(true);
      expect(service.isBadUserAgent('Mozilla/5.0 Chrome/120.0')).toBe(false);
      expect(service.isBlockedProbePath('/.env')).toBe(true);
      expect(service.isBlockedProbePath('/.git/config')).toBe(true);
      expect(service.isBlockedProbePath('/api/plans/published')).toBe(false);
    });

    it('allows legitimate normal input', () => {
      expect(
        service.inspectValue({
          email: 'developer@vultacore.io',
          title: 'How to fix API latency',
        }),
      ).toBeNull();
    });
  });

  describe('Rate Limiting & Brute-Force Lockout', () => {
    it('enforces sliding window rate limit', () => {
      const ip = '203.0.113.10';
      for (let i = 0; i < 3; i++) {
        const res = service.checkRateLimit(`test:${ip}`, 3, 60000, ip, '/api/test');
        expect(res.allowed).toBe(true);
      }
      const blocked = service.checkRateLimit(`test:${ip}`, 3, 60000, ip, '/api/test');
      expect(blocked.allowed).toBe(false);
      expect(blocked.retryAfter).toBeGreaterThan(0);
    });

    it('auto-bans IP after repeated auth failures (bruteforce)', () => {
      const ip = '198.51.100.77';
      expect(service.isIpBanned(ip)).toBeNull();
      for (let i = 0; i < 12; i++) {
        service.recordAuthFailure(ip, '/api/auth/login', 401);
      }
      const ban = service.isIpBanned(ip);
      expect(ban).not.toBeNull();
      expect(ban?.reason).toContain('bruteforce');
    });
  });
});

