import { Global, Module } from '@nestjs/common';
import { SecurityService } from './security.service';
import { SecurityController } from './security.controller';
import { FirewallMiddleware } from './firewall.middleware';
import { RateLimitGuard } from './rate-limit.guard';
import { AuthFailureInterceptor } from './auth-failure.interceptor';

@Global()
@Module({
  controllers: [SecurityController],
  providers: [
    SecurityService,
    FirewallMiddleware,
    RateLimitGuard,
    AuthFailureInterceptor,
  ],
  exports: [
    SecurityService,
    FirewallMiddleware,
    RateLimitGuard,
    AuthFailureInterceptor,
  ],
})
export class SecurityModule {}

