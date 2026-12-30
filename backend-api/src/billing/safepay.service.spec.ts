import * as crypto from 'crypto';
import axios from 'axios';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { SafepayService } from './safepay.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const TEST_API_KEY = 'sec_test_00000000-0000-0000-0000-000000000000';
const TEST_V1_SECRET = 'test_v1_secret_hex_placeholder_0123456789abcdef';
const TEST_WEBHOOK_SECRET = 'test_webhook_secret_0123456789abcdef';
const TEST_WEBHOOK_SECRET_B64 = Buffer.from('0123456789abcdef0123456789abcdef').toString('base64');

function signSha512(rawBody: string, secret = TEST_WEBHOOK_SECRET): string {
  return crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
}

function signSha256Timestamped(
  rawBody: string,
  timestampIso: string,
  secretBase64 = TEST_WEBHOOK_SECRET_B64,
): string {
  const key = Buffer.from(secretBase64, 'base64');
  const hex = crypto
    .createHmac('sha256', key)
    .update(`${timestampIso}.${rawBody}`)
    .digest('hex');
  return `sha256=${hex}`;
}

function makeService(overrides: Record<string, string | undefined> = {}) {
  const envMap: Record<string, string | undefined> = {
    SAFEPAY_ENV: 'sandbox',
    SAFEPAY_API_KEY: TEST_API_KEY,
    SAFEPAY_V1_SECRET: TEST_V1_SECRET,
    SAFEPAY_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET,
    APP_URL: 'https://vultacore.techprogression.com',
    ...overrides,
  };

  const prev: Record<string, string | undefined> = {};
  for (const k of Object.keys(envMap)) {
    prev[k] = process.env[k];
    if (k in overrides) delete process.env[k];
  }

  const config = { get: jest.fn((key: string) => envMap[key]) } as any;
  const usersService = { updatePlan: jest.fn().mockResolvedValue({}) } as any;
  const eventsGateway = { emitSubscriptionUpdated: jest.fn() } as any;
  const dataSource = { query: jest.fn().mockResolvedValue([]) } as any;

  const service = new SafepayService(config, usersService, eventsGateway, dataSource);

  for (const k of Object.keys(prev)) {
    if (prev[k] !== undefined) process.env[k] = prev[k];
  }

  return { service, usersService, eventsGateway, dataSource };
}

describe('SafepayService (Checkout & Webhooks)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a Safepay v3 tracker + passport token and returns checkout URL', async () => {
    const { service, dataSource } = makeService();
    dataSource.query.mockResolvedValueOnce([
      { name: 'Standard', monthlyPrice: '29.00', currency: 'USD' },
    ]);
    mockedAxios.post
      .mockResolvedValueOnce({
        data: { data: { tracker: { token: 'track_test_123' } } },
      } as any)
      .mockResolvedValueOnce({
        data: { data: 'tbt_passport_token_abc' },
      } as any);

    const res = await service.createCheckoutSession(
      'Standard',
      'user_1',
      'user@example.com',
      'month',
    );

    expect(res.provider).toBe('safepay');
    expect(res.environment).toBe('sandbox');
    expect(res.tracker).toBe('track_test_123');
    expect(res.checkoutUrl).toContain('sandbox.api.getsafepay.com/embedded/');
    expect(res.checkoutUrl).toContain('tracker=track_test_123');
    expect(res.checkoutUrl).toContain('tbt=tbt_passport_token_abc');
    const checkoutParsed = new URL(res.checkoutUrl);
    expect(checkoutParsed.searchParams.get('order_id')).toMatch(/^VC-STANDARD-/);
    const redirectParam = checkoutParsed.searchParams.get('redirect_url');
    expect(redirectParam).toBe('https://vultacore.techprogression.com/subscription');
    expect(redirectParam).not.toContain('?');
    expect(mockedAxios.post).toHaveBeenNthCalledWith(
      1,
      'https://sandbox.api.getsafepay.com/order/payments/v3/',
      expect.objectContaining({
        merchant_api_key: TEST_API_KEY,
        amount: 2900,
        currency: 'USD',
        metadata: {
          source: 'hosted',
          order_id: expect.stringMatching(/^VC-STANDARD-/),
        },
      }),
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-SFPY-MERCHANT-SECRET': TEST_V1_SECRET,
        }),
      }),
    );
    expect(dataSource.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO safepay_checkout_session'),
      expect.arrayContaining([
        expect.stringMatching(/^VC-STANDARD-/),
        'track_test_123',
        'user_1',
        'user@example.com',
        'Standard',
        'month',
        2900,
        'USD',
        'sandbox',
      ]),
    );
  });

  it('detects placeholder/invalid credentials, auto-normalizes swapped keys, and surfaces 401 diagnostics', async () => {
    const placeholder = makeService({
      SAFEPAY_API_KEY: 'sec_your_safepay_api_key_here',
      SAFEPAY_V1_SECRET: 'your_safepay_v1_secret_key_here',
    });
    expect(placeholder.service.getConfigDiagnostics()).toEqual(
      expect.objectContaining({
        configured: false,
        configIssue: 'placeholder_credentials',
      }),
    );
    await expect(
      placeholder.service.createCheckoutSession('Standard', 'u1', 'u1@example.com'),
    ).rejects.toThrow(InternalServerErrorException);

    const invalidFmt = makeService({
      SAFEPAY_API_KEY: TEST_API_KEY,
      SAFEPAY_V1_SECRET: TEST_API_KEY,
    });
    expect(invalidFmt.service.getConfigDiagnostics()).toEqual(
      expect.objectContaining({
        configured: false,
        configIssue: 'invalid_key_format',
      }),
    );
    await expect(
      invalidFmt.service.createCheckoutSession('Standard', 'u1', 'u1@example.com'),
    ).rejects.toThrow(InternalServerErrorException);

    // Swapped env vars (64-char secret in SAFEPAY_API_KEY, sec_... public key in SAFEPAY_V1_SECRET)
    const swapped = makeService({
      SAFEPAY_API_KEY: TEST_V1_SECRET,
      SAFEPAY_V1_SECRET: TEST_API_KEY,
    });
    expect(swapped.service.getConfigDiagnostics()).toEqual(
      expect.objectContaining({
        configured: true,
        configIssue: null,
        keysNormalized: true,
        apiKeyPrefix: 'sec_test...',
      }),
    );
    swapped.dataSource.query.mockResolvedValueOnce([
      { name: 'Standard', monthlyPrice: '29.00', currency: 'USD' },
    ]);
    mockedAxios.post
      .mockResolvedValueOnce({
        data: { data: { tracker: { token: 'track_swapped_ok' } } },
      } as any)
      .mockResolvedValueOnce({
        data: { data: 'tbt_swapped_ok' },
      } as any);
    const swappedRes = await swapped.service.createCheckoutSession(
      'Standard',
      'u_swap',
      'swap@example.com',
      'month',
    );
    expect(swappedRes.tracker).toBe('track_swapped_ok');
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://sandbox.api.getsafepay.com/order/payments/v3/',
      expect.objectContaining({ merchant_api_key: TEST_API_KEY }),
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-SFPY-MERCHANT-SECRET': TEST_V1_SECRET,
        }),
      }),
    );

    const valid = makeService();
    mockedAxios.post.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { status: { errors: ['unauthorized', 'strategies/secret: could not fetch client'] } },
      },
    });
    await expect(
      valid.service.createCheckoutSession('Standard', 'u1', 'u1@example.com'),
    ).rejects.toThrow(/Verify SAFEPAY_ENV matches your keys/i);
  });

  it('resolves user & plan from safepay_checkout_session when webhook carries only order_id/tracker', async () => {
    const { service, usersService, eventsGateway, dataSource } = makeService();
    dataSource.query.mockResolvedValueOnce([
      {
        userId: 'user_db_lookup',
        planName: 'Premium',
        billingCycle: 'year',
        trackerToken: 'track_db_555',
        orderId: 'VC-PREMIUM-999',
      },
    ]);

    const raw = JSON.stringify({
      event: 'payment.succeeded',
      data: {
        tracker: {
          token: 'track_db_555',
          metadata: {
            data: {
              source: 'hosted',
              order_id: 'VC-PREMIUM-999',
            },
          },
        },
      },
    });

    const res = await service.handleWebhook(Buffer.from(raw), {
      signature: signSha512(raw),
      eventId: 'evt_db_resolve_1',
    });

    expect(res).toEqual({ received: true, eventType: 'payment.succeeded' });
    expect(dataSource.query).toHaveBeenCalledWith(
      expect.stringContaining('FROM safepay_checkout_session'),
      ['track_db_555', 'VC-PREMIUM-999'],
    );
    expect(usersService.updatePlan).toHaveBeenCalledWith('user_db_lookup', 'Premium', false);
    expect(dataSource.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE safepay_checkout_session'),
      ['completed', 'track_db_555', 'VC-PREMIUM-999'],
    );
    expect(eventsGateway.emitSubscriptionUpdated).toHaveBeenCalledWith(
      'user_db_lookup',
      'Premium',
      'active',
    );
  });

  it('verifies payment tracker via Reporter API (TRACKER_ENDED vs TRACKER_STARTED vs owner check)', async () => {
    const { service, usersService, eventsGateway, dataSource } = makeService();

    // 1. Unsettled tracker -> does not activate
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          token: 'track_pending_1',
          environment: 'sandbox',
          state: 'TRACKER_STARTED',
          client: { api_key: TEST_API_KEY },
        },
      },
    } as any);
    const pendingRes = await service.verifyTrackerAndActivate('track_pending_1', 'user_1');
    expect(pendingRes).toEqual({
      verified: false,
      activated: false,
      state: 'TRACKER_STARTED',
      tracker: 'track_pending_1',
    });
    expect(usersService.updatePlan).not.toHaveBeenCalled();

    // 2. Settled tracker belonging to a different user -> ForbiddenException
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          token: 'track_settled_2',
          environment: 'sandbox',
          state: 'TRACKER_ENDED',
          client: { api_key: TEST_API_KEY },
          metadata: { order_id: { key: 'order_id', value: 'VC-STANDARD-2' } },
          purchase_totals: { quote_amount: { amount: 2900, currency: 'USD' } },
        },
      },
    } as any);
    dataSource.query.mockResolvedValueOnce([
      {
        userId: 'victim_user',
        planName: 'Standard',
        billingCycle: 'month',
        amountMinor: 2900,
        currency: 'USD',
        trackerToken: 'track_settled_2',
        orderId: 'VC-STANDARD-2',
        status: 'pending',
      },
    ]);
    await expect(
      service.verifyTrackerAndActivate('track_settled_2', 'attacker_user'),
    ).rejects.toThrow(ForbiddenException);

    // 3. Valid settled tracker -> activates plan cleanly
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          token: 'track_settled_2',
          environment: 'sandbox',
          state: 'TRACKER_ENDED',
          client: { api_key: TEST_API_KEY },
          metadata: { order_id: { key: 'order_id', value: 'VC-STANDARD-2' } },
          purchase_totals: { quote_amount: { amount: 2900, currency: 'USD' } },
        },
      },
    } as any);
    dataSource.query.mockResolvedValueOnce([
      {
        userId: 'victim_user',
        planName: 'Standard',
        billingCycle: 'month',
        amountMinor: 2900,
        currency: 'USD',
        trackerToken: 'track_settled_2',
        orderId: 'VC-STANDARD-2',
        status: 'pending',
      },
    ]);
    const okRes = await service.verifyTrackerAndActivate('track_settled_2', 'victim_user');
    expect(okRes).toEqual({
      verified: true,
      activated: true,
      state: 'TRACKER_ENDED',
      tracker: 'track_settled_2',
      planName: 'Standard',
      billingCycle: 'month',
    });
    expect(usersService.updatePlan).toHaveBeenCalledWith('victim_user', 'Standard', false);
    expect(eventsGateway.emitSubscriptionUpdated).toHaveBeenCalledWith(
      'victim_user',
      'Standard',
      'active',
    );
  });

  it('extracts clean tracker token when redirect query appends ?order_id=undefined', async () => {
    const { service, usersService, dataSource } = makeService();
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          token: 'track_f0b13d8c-5bdd-472a-a195-34d57b355cce',
          environment: 'sandbox',
          state: 'TRACKER_ENDED',
          client: { api_key: TEST_API_KEY },
          metadata: { order_id: { key: 'order_id', value: 'VC-STANDARD-CLEAN' } },
          purchase_totals: { quote_amount: { amount: 2900, currency: 'USD' } },
        },
      },
    } as any);
    dataSource.query.mockResolvedValueOnce([
      {
        userId: 'user_clean',
        planName: 'Standard',
        billingCycle: 'month',
        amountMinor: 2900,
        currency: 'USD',
        trackerToken: 'track_f0b13d8c-5bdd-472a-a195-34d57b355cce',
        orderId: 'VC-STANDARD-CLEAN',
        status: 'pending',
      },
    ]);

    const res = await service.verifyTrackerAndActivate(
      'track_f0b13d8c-5bdd-472a-a195-34d57b355cce?order_id=undefined',
      'user_clean',
    );
    expect(res.verified).toBe(true);
    expect(res.activated).toBe(true);
    expect(res.tracker).toBe('track_f0b13d8c-5bdd-472a-a195-34d57b355cce');
    expect(mockedAxios.get).toHaveBeenCalledWith(
      'https://sandbox.api.getsafepay.com/reporter/api/v1/payments/track_f0b13d8c-5bdd-472a-a195-34d57b355cce',
      expect.any(Object),
    );
    expect(usersService.updatePlan).toHaveBeenCalledWith('user_clean', 'Standard', false);
  });

  it('fails closed when SAFEPAY_WEBHOOK_SECRET is missing', async () => {
    const { service } = makeService({ SAFEPAY_WEBHOOK_SECRET: '' });
    const raw = JSON.stringify({ event: 'payment.succeeded', data: {} });

    await expect(
      service.handleWebhook(Buffer.from(raw), { signature: signSha512(raw) }),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('rejects missing signature header with 400', async () => {
    const { service } = makeService();
    const raw = JSON.stringify({ event: 'payment.succeeded', data: {} });

    await expect(
      service.handleWebhook(Buffer.from(raw), { signature: '' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects invalid HMAC-SHA512 signature with 401', async () => {
    const { service } = makeService();
    const raw = JSON.stringify({ event: 'payment.succeeded', data: {} });

    await expect(
      service.handleWebhook(Buffer.from(raw), { signature: 'deadbeef' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('verifies HMAC-SHA512 payment.succeeded and activates user plan idempotently', async () => {
    const { service, usersService, eventsGateway } = makeService();
    const raw = JSON.stringify({
      event: 'payment.succeeded',
      data: {
        tracker: 'track_abc',
        metadata: { user_id: 'user_42', plan_name: 'Premium' },
      },
    });
    const sig = signSha512(raw);

    const first = await service.handleWebhook(Buffer.from(raw), {
      signature: sig,
      eventId: 'evt_sfpy_1',
    });
    const second = await service.handleWebhook(Buffer.from(raw), {
      signature: sig,
      eventId: 'evt_sfpy_1',
    });

    expect(first.received).toBe(true);
    expect(second.duplicate).toBe(true);
    expect(usersService.updatePlan).toHaveBeenCalledTimes(1);
    expect(usersService.updatePlan).toHaveBeenCalledWith('user_42', 'Premium', false);
    expect(eventsGateway.emitSubscriptionUpdated).toHaveBeenCalledWith(
      'user_42',
      'Premium',
      'active',
    );
  });

  it('handles Safepay v3 payment.completed envelope with X-SFPY-EVENT-TYPE and persists tracker', async () => {
    const { service, usersService, eventsGateway, dataSource } = makeService({
      SAFEPAY_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET_B64,
    });
    const raw = JSON.stringify({
      data: {
        identifier: 'evt_v3_123',
        webhook_event_type: 'payment.completed',
        subject: {
          payment: {
            token: 'track_v3_789',
            status: 'COMPLETED',
            metadata: {
              user_id: 'user_v3',
              plan_name: 'Standard',
              billing_cycle: 'year',
            },
          },
        },
      },
    });
    const ts = new Date().toISOString();

    const res = await service.handleWebhook(Buffer.from(raw), {
      signature: signSha256Timestamped(raw, ts),
      timestamp: ts,
      eventId: 'evt_v3_123',
      eventType: 'payment.completed',
    });

    expect(res).toEqual({ received: true, eventType: 'payment.completed' });
    expect(usersService.updatePlan).toHaveBeenCalledWith('user_v3', 'Standard', false);
    expect(dataSource.query).toHaveBeenCalledWith(
      expect.stringContaining('"safepayTrackerId"'),
      ['year', expect.any(String), 'track_v3_789', null, 'user_v3'],
    );
    expect(eventsGateway.emitSubscriptionUpdated).toHaveBeenCalledWith(
      'user_v3',
      'Standard',
      'active',
    );
  });

  it('verifies timestamped sha256= webhook and rejects stale timestamps', async () => {
    const { service, usersService } = makeService({
      SAFEPAY_WEBHOOK_SECRET: TEST_WEBHOOK_SECRET_B64,
    });
    const raw = JSON.stringify({
      event_type: 'subscription.renewed',
      data: { metadata: { user_id: 'user_99', plan_name: 'Standard' } },
    });

    const freshTs = new Date().toISOString();
    await service.handleWebhook(Buffer.from(raw), {
      signature: signSha256Timestamped(raw, freshTs),
      timestamp: freshTs,
      eventId: 'evt_ts_fresh',
    });
    expect(usersService.updatePlan).toHaveBeenCalledWith('user_99', 'Standard', false);

    const staleTs = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    await expect(
      service.handleWebhook(Buffer.from(raw), {
        signature: signSha256Timestamped(raw, staleTs),
        timestamp: staleTs,
        eventId: 'evt_ts_stale',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('handles subscription.payment.failed, paused, and unpaid/canceled lifecycle', async () => {
    const { service, usersService, eventsGateway, dataSource } = makeService();

    const failed = JSON.stringify({
      event: 'subscription.payment.failed',
      data: { metadata: { user_id: 'user_life', plan_name: 'Standard' } },
    });
    await service.handleWebhook(Buffer.from(failed), {
      signature: signSha512(failed),
      eventId: 'evt_fail',
    });
    expect(usersService.updatePlan).not.toHaveBeenCalled();
    expect(dataSource.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE user_subscription'),
      ['past_due', 'user_life'],
    );
    expect(eventsGateway.emitSubscriptionUpdated).toHaveBeenCalledWith(
      'user_life',
      'Standard',
      'past_due',
    );

    const paused = JSON.stringify({
      event: 'subscription.paused',
      data: { metadata: { user_id: 'user_life', plan_name: 'Standard' } },
    });
    await service.handleWebhook(Buffer.from(paused), {
      signature: signSha512(paused),
      eventId: 'evt_pause',
    });
    expect(dataSource.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE user_subscription'),
      ['paused', 'user_life'],
    );

    const unpaid = JSON.stringify({
      event: 'subscription.unpaid',
      data: { metadata: { user_id: 'user_life', plan_name: 'Standard' } },
    });
    await service.handleWebhook(Buffer.from(unpaid), {
      signature: signSha512(unpaid),
      eventId: 'evt_unpaid',
    });
    expect(usersService.updatePlan).toHaveBeenCalledWith('user_life', 'Free', false);
    expect(eventsGateway.emitSubscriptionUpdated).toHaveBeenCalledWith(
      'user_life',
      'Free',
      'canceled',
    );
  });
});
