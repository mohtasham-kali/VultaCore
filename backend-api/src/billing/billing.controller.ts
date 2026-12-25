import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  Req,
  BadRequestException,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request } from 'express';
import { SafepayService } from './safepay.service';
import { RateLimit, SkipRateLimit } from '../security/rate-limit.decorator';

interface CheckoutDto {
  planName: string;
  userId: string;
  userEmail: string;
  billingCycle?: 'month' | 'year';
}

@Controller('billing')
export class BillingController {
  private readonly logger = new Logger(BillingController.name);

  constructor(private readonly safepayService: SafepayService) {}

  /**
   * Returns Safepay billing metadata (no secrets exposed).
   * GET /api/billing/provider
   */
  @Get('provider')
  getProviderInfo() {
    return {
      provider: 'safepay',
      safepay: {
        configured: this.safepayService.isConfigured(),
        environment: this.safepayService.getEnvironment(),
        webhookEndpoint: this.safepayService.getWebhookEndpointUrl(),
      },
    };
  }

  /**
   * Creates a Safepay hosted/embedded checkout session and returns the checkout URL.
   * POST /api/billing/checkout
   * Body: { planName: "Standard" | "Premium", userId: "...", userEmail: "...", billingCycle?: "month" | "year" }
   */
  @Post('checkout')
  @RateLimit(10, 60)
  async createCheckout(@Body() body: CheckoutDto) {
    const { planName, userId, userEmail, billingCycle } = body;
    if (!planName || !userId || !userEmail) {
      throw new BadRequestException(
        'planName, userId and userEmail are required.',
      );
    }

    try {
      return await this.safepayService.createCheckoutSession(
        planName,
        userId,
        userEmail,
        billingCycle,
      );
    } catch (err: unknown) {
      if (err instanceof HttpException) {
        throw err;
      }
      const message = (err as Error).message;
      this.logger.error(`Safepay checkout creation failed: ${message}`);
      throw new BadRequestException(message);
    }
  }

  /**
   * Dedicated Safepay checkout initialization endpoint.
   * POST /api/billing/safepay/checkout
   */
  @Post('safepay/checkout')
  @RateLimit(10, 60)
  async createSafepayCheckout(@Body() body: CheckoutDto) {
    const { planName, userId, userEmail, billingCycle } = body;
    if (!planName || !userId || !userEmail) {
      throw new BadRequestException(
        'planName, userId and userEmail are required.',
      );
    }
    return this.safepayService.createCheckoutSession(
      planName,
      userId,
      userEmail,
      billingCycle,
    );
  }

  /**
   * Safepay webhook endpoint.
   * Configure this URL in Safepay Dashboard > Developers > Endpoints:
   *   https://vultacore.techprogression.com/api/billing/safepay/webhook
   * Header: X-SFPY-SIGNATURE (and optional X-SFPY-TIMESTAMP, X-SFPY-EVENT-ID, X-SFPY-EVENT-TYPE)
   */
  @Post('safepay/webhook')
  @SkipRateLimit()
  async handleSafepayWebhook(
    @Req() req: Request,
    @Headers('x-sfpy-signature') signature: string,
    @Headers('x-sfpy-timestamp') timestamp?: string,
    @Headers('x-sfpy-event-id') eventId?: string,
    @Headers('x-sfpy-event-type') eventType?: string,
  ) {
    const rawBody: Buffer = (req as any).rawBody;
    if (!rawBody) {
      throw new BadRequestException(
        'No raw body found. Ensure rawBody is preserved in main.ts.',
      );
    }

    try {
      return await this.safepayService.handleWebhook(rawBody, {
        signature,
        timestamp,
        eventId,
        eventType,
      });
    } catch (err: unknown) {
      const message = (err as Error).message;
      this.logger.error(`Safepay webhook error: ${message}`);
      if (err instanceof HttpException) {
        throw err;
      }
      throw new BadRequestException(message);
    }
  }
}
