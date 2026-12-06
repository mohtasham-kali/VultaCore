import {
  Injectable,
  NestMiddleware,
  Logger,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SecurityService } from './security.service';

@Injectable()
export class FirewallMiddleware implements NestMiddleware {
  private readonly logger = new Logger(FirewallMiddleware.name);

  constructor(private readonly securityService: SecurityService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    // 1. Apply security headers on all API responses
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload',
    );
    res.removeHeader('X-Powered-By');

    const ip = this.securityService.getClientIp(req);
    const cleanPath = (req.originalUrl || req.url || '').split('?')[0].toLowerCase();

    // 2. Check IP ban status (skip ban check only for admin unban endpoint if needed — actually banned IPs shouldn't reach admin either)
    const ban = this.securityService.isIpBanned(ip);
    if (ban) {
      const retryAfter = Math.max(1, Math.ceil((ban.until - Date.now()) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: `Access temporarily blocked by VultaCore Firewall: ${ban.reason}`,
        retryAfter,
      });
      return;
    }

    // 3. Block known security scanner / brute-force User-Agents
    const ua = String(req.headers['user-agent'] || '');
    if (this.securityService.isBadUserAgent(ua)) {
      this.securityService.recordStrike(ip, 'SCANNER_UA', 3, {
        method: req.method,
        path: cleanPath,
      });
      this.logger.warn(`🛡️ Blocked scanner UA from ${ip} on ${cleanPath}`);
      res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Automated vulnerability scanner requests are blocked.',
      });
      return;
    }

    // 4. Block sensitive / probe paths
    if (this.securityService.isBlockedProbePath(cleanPath)) {
      this.securityService.recordStrike(ip, 'SENSITIVE_PATH_PROBE', 2, {
        method: req.method,
        path: cleanPath,
      });
      res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Access denied.',
      });
      return;
    }

    // 5. Inspect decoded URL and Query Parameters strictly
    const decodedUrl = this.securityService.safeDecode(req.originalUrl || req.url || '');
    const urlHit = this.securityService.inspectString(decodedUrl, {
      strictSql: true,
      checkCmd: true,
    });
    if (urlHit) {
      this.securityService.recordStrike(
        ip,
        urlHit.rule,
        urlHit.severity === 'high' ? 2 : 1,
        { method: req.method, path: cleanPath },
      );
      this.logger.warn(`🛡️ Blocked ${urlHit.rule} in URL from ${ip} (${cleanPath})`);
      res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: `Request rejected by VultaCore Firewall (${urlHit.rule}).`,
      });
      return;
    }

    // 6. Inspect parsed query object
    if (req.query && Object.keys(req.query).length > 0) {
      const qHit = this.securityService.inspectValue(req.query, {
        strictSql: true,
        checkCmd: true,
      });
      if (qHit) {
        this.securityService.recordStrike(
          ip,
          qHit.rule,
          qHit.severity === 'high' ? 2 : 1,
          { method: req.method, path: cleanPath },
        );
        res.status(403).json({
          statusCode: 403,
          error: 'Forbidden',
          message: `Query rejected by VultaCore Firewall (${qHit.rule}).`,
        });
        return;
      }
    }

    // 7. Inspect request body (skip raw HMAC webhooks like Paddle / billing webhook)
    const isWebhook = cleanPath.includes('/billing/webhook') || cleanPath.includes('/webhook');
    if (!isWebhook && req.body && typeof req.body === 'object') {
      const isCodeDiscussionEndpoint =
        cleanPath.startsWith('/api/forum') ||
        (cleanPath.startsWith('/api/bots/') && cleanPath.endsWith('/execute'));

      const bodyHit = this.securityService.inspectValue(req.body, {
        strictSql: !isCodeDiscussionEndpoint,
        checkCmd: !isCodeDiscussionEndpoint,
      });
      if (bodyHit) {
        this.securityService.recordStrike(
          ip,
          bodyHit.rule,
          bodyHit.severity === 'high' ? 2 : 1,
          { method: req.method, path: cleanPath },
        );
        this.logger.warn(`🛡️ Blocked ${bodyHit.rule} in body from ${ip} on ${cleanPath}`);
        res.status(403).json({
          statusCode: 403,
          error: 'Forbidden',
          message: `Payload rejected by VultaCore Firewall (${bodyHit.rule}).`,
        });
        return;
      }
    }

    next();
  }
}

