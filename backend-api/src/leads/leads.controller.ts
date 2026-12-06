import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { Lead } from './entities/lead.entity';
import { RateLimit } from '../security/rate-limit.decorator';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';

@Controller('leads')
export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  @Post()
  @RateLimit(10, 300)
  create(@Body() leadData: Partial<Lead>) {
    return this.leadsService.create(leadData);
  }

  @Get()
  @UseGuards(SupabaseAuthGuard, AdminGuard)
  findAll() {
    return this.leadsService.findAll();
  }
}
