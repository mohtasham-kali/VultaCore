import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'vultacore:rate_limit';
export const SKIP_RATE_LIMIT_KEY = 'vultacore:skip_rate_limit';

export interface RateLimitConfig {
  limit: number;
  windowSeconds: number;
}

export const RateLimit = (limit: number, windowSeconds = 60) =>
  SetMetadata(RATE_LIMIT_KEY, { limit, windowSeconds } satisfies RateLimitConfig);

export const SkipRateLimit = () => SetMetadata(SKIP_RATE_LIMIT_KEY, true);

