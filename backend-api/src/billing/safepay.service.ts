import {
  Injectable,
  Logger,
  Inject,
  Optional,
  forwardRef,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import axios from 'axios';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { EventsGateway } from '../events/events.gateway';

export interface SafepayCheckoutResult {
  checkoutUrl: string;
  tracker: string;
  provider: 'safepay';
  environment: 'sandbox' | 'production';
}

export interface SafepayWebhookHeaders {
  signature?: string;
  timestamp?: string;
  eventId?: string;
  eventType?: string;
}

interface SafepayWebhookContext {
  userId: string;
  planName: string;
  billingCycle: 'month' | 'year';
  orderId: string | null;
  trackerId: string | null;
  subscriptionId: string | null;
}

export type SafepayConfigIssue =
  | 'missing_credentials'
  | 'placeholder_credentials'
  | 'invalid_key_format'
  | null;

const DEFAULT_FALLBACK_PRICES: Record<string, { monthly: number; yearly: number; currency: string }> = {
  Standard: { monthly: 29, yearly: 348, currency: 'USD' },
  Premium: { monthly: 99, yearly: 1188, currency: 'USD' },
};

@Injectable()
export class SafepayService {
  private readonly logger = new Logger(SafepayService.name);
  private readonly environment: 'sandbox' | 'production';
  private readonly apiBaseUrl: string;
  private readonly checkoutBaseUrl: string;
  private readonly apiKey: string;
  private readonly v1Secret: string;
  private readonly keysNormalized: boolean = false;
  private readonly webhookSecret: string;
  private readonly appUrl: string;
  private readonly priceOverrides: Record<string, { amount: number; currency: string }> = {};

  // Bounded idempotency cache for retried Safepay webhook deliveries
  private readonly MAX_PROCESSED_EVENTS = 5000;
  private readonly processedEventIds = new Set<string>();
  private readonly SIGNATURE_TOLERANCE_SECONDS = 300; // 5 minutes for timestamped webhooks
  private sessionTableEnsured = false;

  constructor(
    private readonly config: ConfigService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly eventsGateway: EventsGateway,
    @Optional() private readonly dataSource?: DataSource,
  ) {
    const rawEnv = (
      this.config.get<string>('SAFEPAY_ENV') ||
      process.env.SAFEPAY_ENV ||
      'sandbox'
    )
      .toLowerCase()
      .trim();

    this.environment = rawEnv === 'production' || rawEnv === 'live' ? 'production' : 'sandbox';
    this.apiBaseUrl =
      this.environment === 'production'
        ? 'https://api.getsafepay.com'
        : 'https://sandbox.api.getsafepay.com';
    this.checkoutBaseUrl =
      this.environment === 'production'
        ? 'https://getsafepay.com/embedded/'
        : 'https://sandbox.api.getsafepay.com/embedded/';

    const rawApiKey = (
      this.config.get<string>('SAFEPAY_API_KEY') ||
      process.env.SAFEPAY_API_KEY ||
      ''
    ).trim();

    const rawV1Secret = (
      this.config.get<string>('SAFEPAY_V1_SECRET') ||
      process.env.SAFEPAY_V1_SECRET ||
      ''
    ).trim();

    // Safepay's public API key starts with "sec_" while the v1 merchant secret is
    // a 64-char hex token. Because "sec_" looks like "secret", those two env vars
    // are frequently swapped in deployment panels — auto-normalize safely here.
    if (
      rawApiKey &&
      rawV1Secret &&
      !this.isPlaceholderValue(rawApiKey) &&
      !this.isPlaceholderValue(rawV1Secret) &&
      rawV1Secret.startsWith('sec_') &&
      !rawApiKey.startsWith('sec_')
    ) {
      this.apiKey = rawV1Secret;
      this.v1Secret = rawApiKey;
      this.keysNormalized = true;
      this.logger.warn(
        '⚠️ SAFEPAY_API_KEY and SAFEPAY_V1_SECRET are swapped in environment variables (sec_... is the public API key); auto-normalizing for runtime requests.',
      );
    } else {
      this.apiKey = rawApiKey;
      this.v1Secret = rawV1Secret;
    }

    this.webhookSecret = (
      this.config.get<string>('SAFEPAY_WEBHOOK_SECRET') ||
      process.env.SAFEPAY_WEBHOOK_SECRET ||
      ''
    ).trim();

    this.appUrl = (
      this.config.get<string>('APP_URL') ||
      process.env.APP_URL ||
      'https://vultacore.techprogression.com'
    ).replace(/\/+$/, '');

    const rawOverrides =
      this.config.get<string>('SAFEPAY_PLAN_PRICES') ||
      process.env.SAFEPAY_PLAN_PRICES ||
      '';
    if (rawOverrides) {
      try {
        this.priceOverrides = JSON.parse(rawOverrides);
      } catch {
        this.logger.warn('SAFEPAY_PLAN_PRICES is not valid JSON — ignoring overrides.');
      }
    }

    if (this.apiKey || this.v1Secret) {
      const diag = this.getConfigDiagnostics();
      this.logger.log(
        `Safepay initialized in [${this.environment}] mode (apiKey=${diag.apiKeyPrefix || 'missing'}, configIssue=${diag.configIssue || 'none'}, webhookSecret=${this.webhookSecret ? 'configured' : 'missing'})`,
      );
    }
  }

  private isPlaceholderValue(value: string): boolean {
    const lower = value.toLowerCase();
    return (
      !lower ||
      lower.startsWith('your_') ||
      lower.startsWith('sec_your_') ||
      lower.includes('your_safepay_') ||
      lower === 'changeme' ||
      lower === 'placeholder'
    );
  }

  getEnvironment(): 'sandbox' | 'production' {
    return this.environment;
  }

  getConfigDiagnostics(): {
    configured: boolean;
    configIssue: SafepayConfigIssue;
    keysNormalized: boolean;
    environment: 'sandbox' | 'production';
    apiKeyPrefix: string | null;
    hasWebhookSecret: boolean;
    webhookEndpoint: string;
  } {
    let configIssue: SafepayConfigIssue = null;
    if (!this.apiKey || !this.v1Secret) {
      configIssue = 'missing_credentials';
    } else if (
      this.isPlaceholderValue(this.apiKey) ||
      this.isPlaceholderValue(this.v1Secret)
    ) {
      configIssue = 'placeholder_credentials';
    } else if (!this.apiKey.startsWith('sec_') || this.v1Secret.startsWith('sec_')) {
      configIssue = 'invalid_key_format';
    }

    return {
      configured: configIssue === null,
      configIssue,
      keysNormalized: this.keysNormalized,
      environment: this.environment,
      apiKeyPrefix: this.apiKey ? `${this.apiKey.slice(0, 8)}...` : null,
      hasWebhookSecret: Boolean(
        this.webhookSecret && !this.isPlaceholderValue(this.webhookSecret),
      ),
      webhookEndpoint: this.getWebhookEndpointUrl(),
    };
  }

  isConfigured(): boolean {
    return this.getConfigDiagnostics().configIssue === null;
  }

  getWebhookEndpointUrl(): string {
    return `${this.appUrl}/api/billing/safepay/webhook`;
  }

  private async resolvePlanAmount(
    planName: string,
    billingCycle: 'month' | 'year' = 'month',
  ): Promise<{ amountMinor: number; currency: string; canonicalName: string }> {
    const normalized = planName.trim();
    const override = this.priceOverrides[normalized];
    if (override && override.amount > 0) {
      const amount = billingCycle === 'year' ? override.amount * 12 : override.amount;
      return {
        amountMinor: Math.round(amount * 100),
        currency: (override.currency || 'USD').toUpperCase(),
        canonicalName: normalized,
      };
    }

    if (this.dataSource) {
      try {
        const rows = await this.dataSource.query(
          `SELECT name, "monthlyPrice", "yearlyPrice", currency FROM plan WHERE LOWER(name) = LOWER($1) OR LOWER(slug) = LOWER($1) LIMIT 1`,
          [normalized],
        );
        if (rows?.[0]) {
          const monthly = Number(rows[0].monthlyPrice || 0);
          const yearly = Number(rows[0].yearlyPrice || 0);
          const price = billingCycle === 'year' ? (yearly > 0 ? yearly : monthly * 12) : monthly;
          if (price > 0) {
            return {
              amountMinor: Math.round(price * 100),
              currency: String(rows[0].currency || 'USD').toUpperCase(),
              canonicalName: String(rows[0].name || normalized),
            };
          }
        }
      } catch (err: any) {
        this.logger.warn(`Failed reading plan price from DB for "${normalized}": ${err?.message || err}`);
      }
    }

    const fallback = Object.entries(DEFAULT_FALLBACK_PRICES).find(
      ([name]) => name.toLowerCase() === normalized.toLowerCase(),
    );
    if (fallback) {
      const price = billingCycle === 'year' ? fallback[1].yearly : fallback[1].monthly;
      return {
        amountMinor: Math.round(price * 100),
        currency: fallback[1].currency,
        canonicalName: fallback[0],
      };
    }

    throw new BadRequestException(
      `No billable Safepay price configured for plan "${normalized}".`,
    );
  }

  /**
   * Creates a Safepay v3 payment tracker + short-lived passport token (tbt)
   * and returns the hosted/embedded checkout URL.
   */
  async createCheckoutSession(
    planName: string,
    userId: string,
    userEmail: string,
    billingCycle: 'month' | 'year' = 'month',
  ): Promise<SafepayCheckoutResult> {
    if (planName.trim().toLowerCase() === 'enterprise') {
      const subject = encodeURIComponent(`Enterprise Plan Inquiry - ${userEmail || 'VultaCore'}`);
      const body = encodeURIComponent(
        `Hi TechProgression Sales Team,\n\nI would like to inquire about the Enterprise Plan for my account.\n\nAccount Details:\n- Email: ${userEmail}\n- User ID: ${userId}\n- Requested Tier: Enterprise\n\nPlease get in touch regarding custom contract setup and provisioning.\n\nThank you!`,
      );
      return {
        checkoutUrl: `mailto:sales@techprogression.com?subject=${subject}&body=${body}`,
        tracker: 'enterprise_inquiry',
        provider: 'safepay',
        environment: this.environment,
      };
    }

    const diagnostics = this.getConfigDiagnostics();
    if (diagnostics.configIssue === 'missing_credentials') {
      throw new InternalServerErrorException(
        'Safepay API credentials (SAFEPAY_API_KEY, SAFEPAY_V1_SECRET) are not configured.',
      );
    }
    if (diagnostics.configIssue === 'placeholder_credentials') {
      throw new InternalServerErrorException(
        'Safepay credentials on the server still contain template placeholder values. Configure real SAFEPAY_API_KEY and SAFEPAY_V1_SECRET on the server.',
      );
    }
    if (diagnostics.configIssue === 'invalid_key_format') {
      throw new InternalServerErrorException(
        'Safepay key configuration is invalid: SAFEPAY_API_KEY must be the public key (sec_...) and SAFEPAY_V1_SECRET must be the Merchant Secret Key.',
      );
    }

    const { amountMinor, currency, canonicalName } = await this.resolvePlanAmount(planName, billingCycle);
    const safePlanToken = canonicalName.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'PLAN';
    const orderId = `VC-${safePlanToken}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    let requestStage = 'order/payments/v3';
    try {
      // 1. Create Safepay v3 payment tracker session.
      // NOTE: Safepay /order/payments/v3/ strictly accepts only { source, order_id }
      // inside `metadata`; user/plan details are stored in safepay_checkout_session.
      const trackerRes = await axios.post(
        `${this.apiBaseUrl}/order/payments/v3/`,
        {
          merchant_api_key: this.apiKey,
          intent: 'CYBERSOURCE',
          mode: 'payment',
          entry_mode: 'raw',
          currency,
          amount: amountMinor,
          metadata: {
            source: 'hosted',
            order_id: orderId,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-SFPY-MERCHANT-SECRET': this.v1Secret,
          },
          timeout: 15000,
        },
      );

      const trackerToken: string =
        trackerRes.data?.data?.tracker?.token ||
        trackerRes.data?.data?.token ||
        trackerRes.data?.tracker?.token ||
        '';

      if (!trackerToken) {
        this.logger.error(
          `Unexpected Safepay tracker response: ${JSON.stringify(trackerRes.data)}`,
        );
        throw new InternalServerErrorException(
          'Safepay did not return a payment tracker token.',
        );
      }

      // Persist order/tracker -> user/plan mapping before minting passport token
      await this.recordCheckoutSession({
        orderId,
        trackerToken,
        userId,
        userEmail,
        planName: canonicalName,
        billingCycle,
        amountMinor,
        currency,
      });

      // 2. Mint short-lived time-based client passport token (tbt)
      requestStage = 'client/passport/v1/token';
      const passportRes = await axios.post(
        `${this.apiBaseUrl}/client/passport/v1/token`,
        {},
        {
          headers: {
            'X-SFPY-MERCHANT-SECRET': this.v1Secret,
          },
          timeout: 15000,
        },
      );

      const tbt: string =
        passportRes.data?.data ||
        passportRes.data?.token ||
        '';

      if (!tbt || typeof tbt !== 'string') {
        throw new InternalServerErrorException(
          'Safepay did not return a client passport token (tbt).',
        );
      }

      // 3. Build hosted/embedded checkout URL
      // Safepay JS unconditionally appends `?order_id=...&tracker=...` to redirect_url,
      // so keep redirect_url free of query params and pass order_id explicitly.
      const redirectUrl = `${this.appUrl}/subscription`;
      const cancelUrl = `${this.appUrl}/subscription?canceled=true&provider=safepay`;

      const checkoutParams = new URLSearchParams({
        env: this.environment,
        order_id: orderId,
        tracker: trackerToken,
        tbt,
        source: 'hosted',
        redirect_url: redirectUrl,
        cancel_url: cancelUrl,
      });

      const checkoutUrl = `${this.checkoutBaseUrl}?${checkoutParams.toString()}`;
      this.logger.log(
        `🛒 Safepay checkout created for user=${userId} plan=${canonicalName} tracker=${trackerToken} order=${orderId} (${amountMinor} ${currency})`,
      );

      return {
        checkoutUrl,
        tracker: trackerToken,
        provider: 'safepay',
        environment: this.environment,
      };
    } catch (err: any) {
      if (err instanceof BadRequestException || err instanceof InternalServerErrorException) {
        throw err;
      }
      const status = err?.response?.status;
      const errorsList: string[] = Array.isArray(err?.response?.data?.status?.errors)
        ? err.response.data.status.errors.map((e: any) => String(e))
        : [];
      const apiDetail =
        errorsList[0] ||
        err?.response?.data?.message ||
        err?.message ||
        String(err);

      if (status === 401 || apiDetail.toLowerCase() === 'unauthorized') {
        this.logger.error(
          `Safepay 401 unauthorized at stage=${requestStage} env=${this.environment} url=${this.apiBaseUrl} apiKey=${diagnostics.apiKeyPrefix || 'none'} errors=${JSON.stringify(errorsList)}`,
        );
        throw new BadRequestException(
          `Safepay checkout failed: unauthorized in ${this.environment} mode (${this.apiBaseUrl}). Verify SAFEPAY_ENV matches your keys ('sandbox' vs 'production') and that SAFEPAY_V1_SECRET on the server is your active Merchant Secret Key.`,
        );
      }

      this.logger.error(
        `Safepay checkout creation failed at stage=${requestStage}: ${errorsList.join(' | ') || apiDetail}`,
      );
      throw new BadRequestException(`Safepay checkout failed: ${apiDetail}`);
    }
  }

  /**
   * Cryptographically verifies an incoming Safepay webhook payload (fail closed).
   * Supports both:
   *  - Timestamped v2/Raastwire format: X-SFPY-TIMESTAMP + X-SFPY-SIGNATURE ("sha256=<hex>", base64-decoded secret)
   *  - Standard merchant / @sfpy/node-core format: X-SFPY-SIGNATURE (HMAC-SHA512 hex over rawBody)
   */
  verifyWebhookSignature(rawBody: Buffer, headers: SafepayWebhookHeaders): void {
    if (!this.webhookSecret) {
      this.logger.error(
        'SAFEPAY_WEBHOOK_SECRET is not configured — rejecting webhook (fail closed).',
      );
      throw new InternalServerErrorException(
        'Safepay webhook secret is not configured.',
      );
    }

    const sigRaw = (headers.signature || '').trim();
    if (!sigRaw || !rawBody || rawBody.length === 0) {
      throw new BadRequestException(
        'Missing X-SFPY-SIGNATURE header or empty request body.',
      );
    }

    // Mode A: Timestamped HMAC-SHA256 webhook (X-SFPY-TIMESTAMP + sha256=<hex>)
    if (headers.timestamp && sigRaw.toLowerCase().startsWith('sha256=')) {
      const tsStr = headers.timestamp.trim();
      const eventTimeSec = Date.parse(tsStr) / 1000;
      const nowSec = Date.now() / 1000;

      if (
        Number.isNaN(eventTimeSec) ||
        Math.abs(nowSec - eventTimeSec) > this.SIGNATURE_TOLERANCE_SECONDS
      ) {
        throw new UnauthorizedException('Webhook timestamp outside tolerance window.');
      }

      const secretKey = Buffer.from(this.webhookSecret, 'base64');
      const signedMessage = Buffer.concat([
        Buffer.from(`${tsStr}.`, 'utf8'),
        rawBody,
      ]);
      const expectedHex = crypto
        .createHmac('sha256', secretKey)
        .update(signedMessage)
        .digest('hex');

      const expectedSig = `sha256=${expectedHex}`;
      const providedBuf = Buffer.from(sigRaw.toLowerCase(), 'utf8');
      const expectedBuf = Buffer.from(expectedSig, 'utf8');

      if (
        providedBuf.length !== expectedBuf.length ||
        !crypto.timingSafeEqual(providedBuf, expectedBuf)
      ) {
        throw new UnauthorizedException('Invalid Safepay webhook signature.');
      }
      return;
    }

    // Mode B: Standard Safepay merchant webhook (HMAC-SHA512 hex over rawBody)
    const providedHex = sigRaw.toLowerCase().startsWith('sha512=')
      ? sigRaw.slice(7).toLowerCase()
      : sigRaw.toLowerCase();

    const expectedHex = crypto
      .createHmac('sha512', this.webhookSecret)
      .update(rawBody)
      .digest('hex');

    const providedBuf = Buffer.from(providedHex, 'utf8');
    const expectedBuf = Buffer.from(expectedHex, 'utf8');

    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new UnauthorizedException('Invalid Safepay webhook signature.');
    }
  }

  /**
   * Verifies and processes incoming Safepay webhook events idempotently.
   * POST /api/billing/safepay/webhook
   */
  async handleWebhook(
    rawBody: Buffer,
    headers: SafepayWebhookHeaders,
  ): Promise<{ received: boolean; eventType: string; duplicate?: boolean }> {
    // 1. Verify HMAC signature BEFORE parsing JSON
    this.verifyWebhookSignature(rawBody, headers);

    let payload: any;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw new BadRequestException('Invalid JSON webhook payload.');
    }

    const data: any = payload?.data ?? {};
    const eventType: string =
      (headers.eventType ||
        payload?.type ||
        payload?.event ||
        payload?.event_type ||
        data?.webhook_event_type ||
        '').trim();
    const eventId: string =
      (headers.eventId ||
        payload?.id ||
        payload?.event_id ||
        data?.identifier ||
        '').trim();

    // 2. Idempotency check
    if (eventId && this.processedEventIds.has(eventId)) {
      this.logger.debug(`Skipping duplicate Safepay eventId=${eventId} (${eventType})`);
      return { received: true, eventType, duplicate: true };
    }

    this.logger.log(`📩 Safepay webhook: ${eventType} (eventId=${eventId || 'n/a'})`);

    switch (eventType) {
      case 'payment.succeeded':
      case 'payment.completed':
      case 'payment.settled':
      case 'subscription.created':
      case 'subscription.activated':
      case 'subscription.renewed':
      case 'subscription.resumed':
      case 'subscription.payment.succeeded':
        await this.handleActivation(eventType, data);
        break;

      case 'subscription.payment.failed':
        await this.handlePastDue(data);
        break;

      case 'subscription.paused':
        await this.handlePaused(data);
        break;

      case 'subscription.unpaid':
      case 'subscription.canceled':
      case 'subscription.cancelled':
        await this.handleCancellation(eventType, data);
        break;

      case 'payment.failed': {
        const ctx = await this.resolveWebhookContext(data);
        if (ctx.trackerId || ctx.orderId) {
          await this.updateCheckoutSessionStatus(ctx.trackerId, ctx.orderId, 'failed');
        }
        this.logger.warn(
          `⚠️ Safepay payment.failed tracker=${ctx.trackerId || 'n/a'} user=${ctx.userId || 'unknown'}`,
        );
        break;
      }

      default:
        this.logger.debug(`Ignoring unhandled Safepay eventType=${eventType}`);
        break;
    }

    if (eventId) {
      if (this.processedEventIds.size >= this.MAX_PROCESSED_EVENTS) {
        const oldest = this.processedEventIds.values().next().value;
        if (oldest) this.processedEventIds.delete(oldest);
      }
      this.processedEventIds.add(eventId);
    }

    return { received: true, eventType };
  }

  private async ensureCheckoutSessionTable(): Promise<void> {
    if (!this.dataSource || this.sessionTableEnsured) return;
    try {
      const dbType = this.dataSource.options?.type;
      if (dbType === 'postgres') {
        await this.dataSource.query(`
          CREATE TABLE IF NOT EXISTS safepay_checkout_session (
            id varchar PRIMARY KEY,
            "orderId" varchar UNIQUE NOT NULL,
            "trackerToken" varchar,
            "userId" varchar NOT NULL,
            "userEmail" varchar DEFAULT '',
            "planName" varchar NOT NULL,
            "billingCycle" varchar DEFAULT 'month',
            "amountMinor" integer NOT NULL,
            currency varchar DEFAULT 'USD',
            environment varchar DEFAULT 'sandbox',
            status varchar DEFAULT 'pending',
            "createdAt" timestamp with time zone DEFAULT NOW(),
            "updatedAt" timestamp with time zone DEFAULT NOW()
          );
          CREATE INDEX IF NOT EXISTS idx_safepay_session_tracker ON safepay_checkout_session("trackerToken");
        `);
      } else if (dbType === 'sqlite') {
        await this.dataSource.query(`
          CREATE TABLE IF NOT EXISTS safepay_checkout_session (
            id varchar PRIMARY KEY,
            orderId varchar UNIQUE NOT NULL,
            trackerToken varchar,
            userId varchar NOT NULL,
            userEmail varchar DEFAULT '',
            planName varchar NOT NULL,
            billingCycle varchar DEFAULT 'month',
            amountMinor integer NOT NULL,
            currency varchar DEFAULT 'USD',
            environment varchar DEFAULT 'sandbox',
            status varchar DEFAULT 'pending',
            createdAt datetime DEFAULT CURRENT_TIMESTAMP,
            updatedAt datetime DEFAULT CURRENT_TIMESTAMP
          );
        `);
      }
      this.sessionTableEnsured = true;
    } catch (err: any) {
      this.logger.warn(
        `Could not ensure safepay_checkout_session table: ${err?.message || err}`,
      );
    }
  }

  private async recordCheckoutSession(session: {
    orderId: string;
    trackerToken: string;
    userId: string;
    userEmail: string;
    planName: string;
    billingCycle: 'month' | 'year';
    amountMinor: number;
    currency: string;
  }): Promise<void> {
    if (!this.dataSource) return;
    await this.ensureCheckoutSessionTable();
    try {
      await this.dataSource.query(
        `INSERT INTO safepay_checkout_session
          (id, "orderId", "trackerToken", "userId", "userEmail", "planName", "billingCycle", "amountMinor", currency, environment, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [
          crypto.randomUUID(),
          session.orderId,
          session.trackerToken,
          session.userId,
          session.userEmail || '',
          session.planName,
          session.billingCycle,
          session.amountMinor,
          session.currency,
          this.environment,
        ],
      );
    } catch (err: any) {
      this.logger.warn(
        `Failed saving safepay_checkout_session order=${session.orderId}: ${err?.message || err}`,
      );
    }
  }

  private async updateCheckoutSessionStatus(
    trackerId: string | null,
    orderId: string | null,
    status: string,
  ): Promise<void> {
    if (!this.dataSource || (!trackerId && !orderId)) return;
    try {
      await this.dataSource.query(
        `UPDATE safepay_checkout_session
         SET status = $1, "updatedAt" = CURRENT_TIMESTAMP
         WHERE ("trackerToken" IS NOT NULL AND "trackerToken" = $2)
            OR ("orderId" IS NOT NULL AND "orderId" = $3)`,
        [status, trackerId || '', orderId || ''],
      );
    } catch (err: any) {
      this.logger.warn(
        `Failed updating safepay_checkout_session status=${status}: ${err?.message || err}`,
      );
    }
  }

  /**
   * Normalizes metadata and reference IDs across Safepay v1/v2 and v3 webhook envelopes.
   */
  private extractWebhookContext(data: any): SafepayWebhookContext {
    const metadata =
      data?.metadata?.data ||
      data?.metadata ||
      data?.custom_data ||
      data?.subject?.payment?.metadata?.data ||
      data?.subject?.payment?.metadata ||
      data?.subject?.subscription?.metadata ||
      data?.notification?.metadata ||
      data?.tracker?.metadata?.data ||
      data?.tracker?.metadata ||
      {};

    const rawTracker =
      data?.tracker?.token ||
      data?.subject?.payment?.tracker ||
      data?.subject?.payment?.token ||
      data?.notification?.tracker ||
      (typeof data?.tracker === 'string' ? data.tracker : '') ||
      (typeof data?.token === 'string' ? data.token : '');

    const rawOrderMeta = metadata?.order_id ?? metadata?.orderId;
    const orderMetaValue =
      rawOrderMeta && typeof rawOrderMeta === 'object'
        ? rawOrderMeta.value
        : rawOrderMeta;

    const rawOrderId =
      orderMetaValue ||
      data?.reference ||
      data?.order_id ||
      data?.subject?.payment?.reference ||
      data?.tracker?.reference ||
      '';

    const rawSubId =
      data?.subscription_id ||
      data?.subscription?.id ||
      data?.subject?.subscription?.id ||
      data?.subject?.subscription?.token ||
      '';

    return {
      userId: String(metadata?.user_id || metadata?.userId || '').trim(),
      planName: String(metadata?.plan_name || metadata?.planName || '').trim(),
      billingCycle: metadata?.billing_cycle === 'year' ? 'year' : 'month',
      orderId: rawOrderId ? String(rawOrderId).trim() : null,
      trackerId: rawTracker ? String(rawTracker).trim() : null,
      subscriptionId: rawSubId ? String(rawSubId).trim() : null,
    };
  }

  private async resolveWebhookContext(data: any): Promise<SafepayWebhookContext> {
    const ctx = this.extractWebhookContext(data);
    if ((ctx.userId && ctx.planName) || !this.dataSource || (!ctx.trackerId && !ctx.orderId)) {
      return ctx;
    }

    try {
      const rows = await this.dataSource.query(
        `SELECT "userId", "planName", "billingCycle", "trackerToken", "orderId"
         FROM safepay_checkout_session
         WHERE ("trackerToken" IS NOT NULL AND "trackerToken" = $1)
            OR ("orderId" IS NOT NULL AND "orderId" = $2)
         LIMIT 1`,
        [ctx.trackerId || '', ctx.orderId || ''],
      );
      if (rows?.[0]) {
        return {
          ...ctx,
          userId: ctx.userId || String(rows[0].userId || '').trim(),
          planName: ctx.planName || String(rows[0].planName || '').trim(),
          billingCycle:
            rows[0].billingCycle === 'year' ? 'year' : ctx.billingCycle,
          orderId: ctx.orderId || (rows[0].orderId ? String(rows[0].orderId) : null),
          trackerId:
            ctx.trackerId || (rows[0].trackerToken ? String(rows[0].trackerToken) : null),
        };
      }
    } catch (err: any) {
      this.logger.warn(
        `Failed looking up safepay_checkout_session (tracker=${ctx.trackerId}, order=${ctx.orderId}): ${err?.message || err}`,
      );
    }

    return ctx;
  }

  /**
   * Authoritatively verifies a Safepay tracker server-to-server via Safepay's Reporter API
   * (GET /reporter/api/v1/payments/{tracker}) and activates the bound checkout session
   * when state === 'TRACKER_ENDED'. Works alongside or independently of webhooks.
   */
  async verifyTrackerAndActivate(
    trackerToken: string,
    requestedUserId?: string,
  ): Promise<{
    verified: boolean;
    activated: boolean;
    state: string;
    tracker: string;
    planName?: string;
    billingCycle?: string;
    alreadyCompleted?: boolean;
  }> {
    const rawTracker = String(trackerToken || '').trim();
    const trackerMatch = rawTracker.match(/^track_[a-zA-Z0-9_-]+/);
    const tracker = trackerMatch ? trackerMatch[0] : '';
    if (!tracker) {
      throw new BadRequestException('A valid Safepay tracker token (track_...) is required.');
    }

    const diagnostics = this.getConfigDiagnostics();
    if (diagnostics.configIssue !== null) {
      throw new InternalServerErrorException(
        `Safepay credentials invalid or missing (${diagnostics.configIssue}).`,
      );
    }

    let trackerData: any;
    try {
      const res = await axios.get(
        `${this.apiBaseUrl}/reporter/api/v1/payments/${encodeURIComponent(tracker)}`,
        {
          headers: {
            'X-SFPY-MERCHANT-SECRET': this.v1Secret,
          },
          timeout: 15000,
        },
      );
      trackerData = res.data?.data;
    } catch (err: any) {
      const status = err?.response?.status;
      const errorsList: string[] = Array.isArray(err?.response?.data?.status?.errors)
        ? err.response.data.status.errors.map((e: any) => String(e))
        : [];
      const apiDetail =
        errorsList[0] || err?.response?.data?.message || err?.message || String(err);
      if (status === 401 || apiDetail.toLowerCase() === 'unauthorized') {
        throw new BadRequestException(
          `Safepay verification failed: unauthorized in ${this.environment} mode.`,
        );
      }
      throw new BadRequestException(`Safepay verification failed: ${apiDetail}`);
    }

    if (!trackerData || typeof trackerData !== 'object') {
      throw new BadRequestException('Safepay returned an empty tracker payload.');
    }

    if (trackerData.client?.api_key && trackerData.client.api_key !== this.apiKey) {
      throw new UnauthorizedException('Safepay tracker belongs to a different merchant key.');
    }
    if (trackerData.environment && trackerData.environment !== this.environment) {
      throw new UnauthorizedException(
        `Safepay tracker environment (${trackerData.environment}) does not match configured environment (${this.environment}).`,
      );
    }

    const state = String(trackerData.state || '').trim();
    const rawOrderMeta = trackerData.metadata?.order_id;
    const orderId =
      rawOrderMeta && typeof rawOrderMeta === 'object'
        ? String(rawOrderMeta.value || '').trim()
        : String(rawOrderMeta || '').trim();

    if (state !== 'TRACKER_ENDED') {
      if (state === 'TRACKER_CANCELLED' || state === 'TRACKER_EXPIRED') {
        await this.updateCheckoutSessionStatus(tracker, orderId || null, 'canceled');
      }
      return {
        verified: false,
        activated: false,
        state: state || 'UNKNOWN',
        tracker,
      };
    }

    if (!this.dataSource) {
      throw new InternalServerErrorException(
        'Database connection unavailable to resolve checkout session.',
      );
    }

    const rows = await this.dataSource.query(
      `SELECT "userId", "planName", "billingCycle", "amountMinor", currency, "trackerToken", "orderId", status
       FROM safepay_checkout_session
       WHERE ("trackerToken" IS NOT NULL AND "trackerToken" = $1)
          OR ($2 <> '' AND "orderId" = $2)
       LIMIT 1`,
      [tracker, orderId],
    );

    const sessionRow = rows?.[0];
    if (!sessionRow) {
      throw new BadRequestException(
        'No local checkout session matches this Safepay tracker.',
      );
    }

    const sessionUserId = String(sessionRow.userId || '').trim();
    const planName = String(sessionRow.planName || '').trim();
    const billingCycle: 'month' | 'year' =
      sessionRow.billingCycle === 'year' ? 'year' : 'month';

    if (requestedUserId && sessionUserId !== String(requestedUserId).trim()) {
      throw new ForbiddenException('This payment tracker belongs to a different user.');
    }

    const quoteAmount = Number(trackerData.purchase_totals?.quote_amount?.amount ?? 0);
    const quoteCurrency = String(
      trackerData.purchase_totals?.quote_amount?.currency || '',
    ).toUpperCase();
    const expectedAmount = Number(sessionRow.amountMinor ?? 0);
    const expectedCurrency = String(sessionRow.currency || '').toUpperCase();

    if (expectedAmount > 0 && quoteAmount > 0 && quoteAmount < expectedAmount) {
      throw new BadRequestException(
        `Paid amount (${quoteAmount}) is less than expected amount (${expectedAmount}).`,
      );
    }
    if (expectedCurrency && quoteCurrency && quoteCurrency !== expectedCurrency) {
      throw new BadRequestException(
        `Paid currency (${quoteCurrency}) does not match expected currency (${expectedCurrency}).`,
      );
    }

    if (sessionRow.status === 'completed') {
      return {
        verified: true,
        activated: true,
        state,
        tracker,
        planName,
        billingCycle,
        alreadyCompleted: true,
      };
    }

    const ctx: SafepayWebhookContext = {
      userId: sessionUserId,
      planName,
      billingCycle,
      orderId: sessionRow.orderId ? String(sessionRow.orderId) : orderId || null,
      trackerId: tracker,
      subscriptionId: null,
    };

    await this.usersService.updatePlan(sessionUserId, planName, false);
    await this.syncSafepayActivationMetadata(sessionUserId, ctx);
    await this.updateCheckoutSessionStatus(tracker, ctx.orderId, 'completed');

    this.logger.log(
      `✅ Safepay payment verified via Reporter API: user=${sessionUserId} plan=${planName} tracker=${tracker}`,
    );
    this.eventsGateway.emitSubscriptionUpdated(sessionUserId, planName, 'active');

    return {
      verified: true,
      activated: true,
      state,
      tracker,
      planName,
      billingCycle,
    };
  }

  private async updateSubscriptionStatus(userId: string, status: string): Promise<void> {
    if (!this.dataSource) return;
    try {
      await this.dataSource.query(
        `UPDATE user_subscription SET "status" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE "userId" = $2`,
        [status, userId],
      );
    } catch (err: any) {
      this.logger.warn(
        `Could not update user_subscription status=${status} for user=${userId}: ${err?.message || err}`,
      );
    }
  }

  private async syncSafepayActivationMetadata(
    userId: string,
    ctx: SafepayWebhookContext,
  ): Promise<void> {
    if (!this.dataSource) return;
    const periodDays = ctx.billingCycle === 'year' ? 365 : 30;
    const periodEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000).toISOString();
    try {
      await this.dataSource.query(
        `UPDATE user_subscription
         SET "status" = 'active',
             "billingInterval" = $1,
             "currentPeriodStart" = CURRENT_TIMESTAMP,
             "currentPeriodEnd" = $2,
             "safepayTrackerId" = COALESCE($3, "safepayTrackerId"),
             "safepaySubscriptionId" = COALESCE($4, "safepaySubscriptionId"),
             "updatedAt" = CURRENT_TIMESTAMP
         WHERE "userId" = $5`,
        [ctx.billingCycle, periodEnd, ctx.trackerId, ctx.subscriptionId, userId],
      );
    } catch (err: any) {
      this.logger.warn(
        `Could not sync Safepay metadata for user=${userId}: ${err?.message || err}`,
      );
    }
  }

  private async handleActivation(eventType: string, data: any): Promise<void> {
    const ctx = await this.resolveWebhookContext(data);

    if (!ctx.userId || !ctx.planName) {
      this.logger.warn(
        `[Safepay ${eventType}] Missing user_id or plan_name in metadata/session (tracker=${ctx.trackerId || 'n/a'}, order=${ctx.orderId || 'n/a'}) — skipping`,
      );
      return;
    }

    await this.usersService.updatePlan(ctx.userId, ctx.planName, false);
    await this.syncSafepayActivationMetadata(ctx.userId, ctx);
    await this.updateCheckoutSessionStatus(ctx.trackerId, ctx.orderId, 'completed');

    this.logger.log(`✅ Safepay plan activated: user=${ctx.userId} plan=${ctx.planName}`);
    this.eventsGateway.emitSubscriptionUpdated(ctx.userId, ctx.planName, 'active');
  }

  private async handlePastDue(data: any): Promise<void> {
    const ctx = await this.resolveWebhookContext(data);
    if (!ctx.userId) {
      this.logger.warn('[Safepay subscription.payment.failed] Missing user_id — skipping');
      return;
    }

    // Retain access during Safepay's retry cycle while marking status past_due
    await this.updateSubscriptionStatus(ctx.userId, 'past_due');
    const planName = ctx.planName || 'Free';
    this.logger.warn(`⚠️ Safepay subscription past_due: user=${ctx.userId}`);
    this.eventsGateway.emitSubscriptionUpdated(ctx.userId, planName, 'past_due');
  }

  private async handlePaused(data: any): Promise<void> {
    const ctx = await this.resolveWebhookContext(data);
    if (!ctx.userId) {
      this.logger.warn('[Safepay subscription.paused] Missing user_id — skipping');
      return;
    }

    await this.updateSubscriptionStatus(ctx.userId, 'paused');
    const planName = ctx.planName || 'Free';
    this.logger.log(`⏸️ Safepay subscription paused: user=${ctx.userId}`);
    this.eventsGateway.emitSubscriptionUpdated(ctx.userId, planName, 'paused');
  }

  private async handleCancellation(eventType: string, data: any): Promise<void> {
    const ctx = await this.resolveWebhookContext(data);
    if (!ctx.userId) {
      this.logger.warn(`[Safepay ${eventType}] Missing user_id — skipping`);
      return;
    }

    await this.usersService.updatePlan(ctx.userId, 'Free', false);
    await this.updateSubscriptionStatus(ctx.userId, 'active');

    this.logger.log(`🚫 Safepay ${eventType}: user=${ctx.userId} → downgraded to Free`);
    this.eventsGateway.emitSubscriptionUpdated(ctx.userId, 'Free', 'canceled');
  }
}
