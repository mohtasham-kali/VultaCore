import {
  Injectable,
  Logger,
  Inject,
  Optional,
  forwardRef,
  BadRequestException,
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
  trackerId: string | null;
  subscriptionId: string | null;
}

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
  private readonly webhookSecret: string;
  private readonly appUrl: string;
  private readonly priceOverrides: Record<string, { amount: number; currency: string }> = {};

  // Bounded idempotency cache for retried Safepay webhook deliveries
  private readonly MAX_PROCESSED_EVENTS = 5000;
  private readonly processedEventIds = new Set<string>();
  private readonly SIGNATURE_TOLERANCE_SECONDS = 300; // 5 minutes for timestamped webhooks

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

    this.apiKey = (
      this.config.get<string>('SAFEPAY_API_KEY') ||
      process.env.SAFEPAY_API_KEY ||
      ''
    ).trim();

    this.v1Secret = (
      this.config.get<string>('SAFEPAY_V1_SECRET') ||
      process.env.SAFEPAY_V1_SECRET ||
      ''
    ).trim();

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

    if (this.apiKey) {
      this.logger.log(
        `Safepay initialized in [${this.environment}] mode (apiKey=${this.apiKey.slice(0, 8)}..., webhookSecret=${this.webhookSecret ? 'configured' : 'missing'})`,
      );
    }
  }

  getEnvironment(): 'sandbox' | 'production' {
    return this.environment;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.v1Secret);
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

    if (!this.apiKey || !this.v1Secret) {
      throw new InternalServerErrorException(
        'Safepay API credentials (SAFEPAY_API_KEY, SAFEPAY_V1_SECRET) are not configured.',
      );
    }

    const { amountMinor, currency, canonicalName } = await this.resolvePlanAmount(planName, billingCycle);
    const orderId = `VC-${canonicalName.toUpperCase()}-${Date.now()}`;

    try {
      // 1. Create Safepay v3 payment tracker session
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
            user_id: userId,
            user_email: userEmail,
            plan_name: canonicalName,
            billing_cycle: billingCycle,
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

      // 2. Mint short-lived time-based client passport token (tbt)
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
      const redirectUrl = `${this.appUrl}/subscription?upgraded=true&provider=safepay&tracker=${encodeURIComponent(trackerToken)}`;
      const cancelUrl = `${this.appUrl}/subscription?canceled=true&provider=safepay`;

      const checkoutParams = new URLSearchParams({
        env: this.environment,
        tracker: trackerToken,
        tbt,
        source: 'hosted',
        redirect_url: redirectUrl,
        cancel_url: cancelUrl,
      });

      const checkoutUrl = `${this.checkoutBaseUrl}?${checkoutParams.toString()}`;
      this.logger.log(
        `🛒 Safepay checkout created for user=${userId} plan=${canonicalName} tracker=${trackerToken} (${amountMinor} ${currency})`,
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
      const apiDetail = err?.response?.data?.status?.errors?.[0] || err?.response?.data?.message || err?.message || String(err);
      this.logger.error(`Safepay checkout creation failed: ${apiDetail}`);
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
        const ctx = this.extractWebhookContext(data);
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

  /**
   * Normalizes metadata and reference IDs across Safepay v1/v2 and v3 webhook envelopes.
   */
  private extractWebhookContext(data: any): SafepayWebhookContext {
    const metadata =
      data?.metadata ||
      data?.custom_data ||
      data?.subject?.payment?.metadata ||
      data?.subject?.subscription?.metadata ||
      data?.notification?.metadata ||
      data?.tracker?.metadata ||
      {};

    const rawTracker =
      data?.tracker?.token ||
      data?.subject?.payment?.tracker ||
      data?.subject?.payment?.token ||
      data?.notification?.tracker ||
      (typeof data?.tracker === 'string' ? data.tracker : '') ||
      (typeof data?.token === 'string' ? data.token : '');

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
      trackerId: rawTracker ? String(rawTracker).trim() : null,
      subscriptionId: rawSubId ? String(rawSubId).trim() : null,
    };
  }

  private async updateSubscriptionStatus(userId: string, status: string): Promise<void> {
    if (!this.dataSource) return;
    try {
      await this.dataSource.query(
        `UPDATE user_subscription SET "status" = $1, "updatedAt" = NOW() WHERE "userId" = $2`,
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
    try {
      await this.dataSource.query(
        `UPDATE user_subscription
         SET "status" = 'active',
             "billingInterval" = $1,
             "currentPeriodStart" = NOW(),
             "currentPeriodEnd" = NOW() + make_interval(days => $2),
             "safepayTrackerId" = COALESCE($3, "safepayTrackerId"),
             "safepaySubscriptionId" = COALESCE($4, "safepaySubscriptionId"),
             "updatedAt" = NOW()
         WHERE "userId" = $5`,
        [ctx.billingCycle, periodDays, ctx.trackerId, ctx.subscriptionId, userId],
      );
    } catch (err: any) {
      this.logger.warn(
        `Could not sync Safepay metadata for user=${userId}: ${err?.message || err}`,
      );
    }
  }

  private async handleActivation(eventType: string, data: any): Promise<void> {
    const ctx = this.extractWebhookContext(data);

    if (!ctx.userId || !ctx.planName) {
      this.logger.warn(
        `[Safepay ${eventType}] Missing user_id or plan_name in metadata — skipping`,
      );
      return;
    }

    await this.usersService.updatePlan(ctx.userId, ctx.planName, false);
    await this.syncSafepayActivationMetadata(ctx.userId, ctx);

    this.logger.log(`✅ Safepay plan activated: user=${ctx.userId} plan=${ctx.planName}`);
    this.eventsGateway.emitSubscriptionUpdated(ctx.userId, ctx.planName, 'active');
  }

  private async handlePastDue(data: any): Promise<void> {
    const ctx = this.extractWebhookContext(data);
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
    const ctx = this.extractWebhookContext(data);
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
    const ctx = this.extractWebhookContext(data);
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
