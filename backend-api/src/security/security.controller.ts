import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { SecurityService } from './security.service';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';
import { RateLimit } from './rate-limit.decorator';

@Controller('security')
@UseGuards(SupabaseAuthGuard, AdminGuard)
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  @Get('status')
  @RateLimit(60, 60)
  getStatus() {
    return this.securityService.getStats();
  }

  @Post('ban')
  @RateLimit(20, 60)
  banIp(@Body() body: { ip: string; reason?: string; minutes?: number }) {
    if (!body?.ip) {
      return { success: false, message: 'IP address is required' };
    }
    const durationMs = Math.max(1, Number(body.minutes || 30)) * 60 * 1000;
    this.securityService.banIp(
      body.ip.trim(),
      body.reason || 'Manually blocked by administrator',
      durationMs,
    );
    return { success: true, ip: body.ip.trim() };
  }

  @Post('unban')
  @RateLimit(20, 60)
  unbanIp(@Body() body: { ip: string }) {
    if (!body?.ip) {
      return { success: false, message: 'IP address is required' };
    }
    const removed = this.securityService.unbanIp(body.ip.trim());
    return { success: true, removed, ip: body.ip.trim() };
  }
}

