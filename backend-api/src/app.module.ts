import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PlansModule } from './plans/plans.module';
import { LeadsModule } from './leads/leads.module';
import { ForumModule } from './forum/forum.module';
import { BotsModule } from './bots/bots.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ChatModule } from './chat/chat.module';
import { SettingsModule } from './settings/settings.module';
import { BillingModule } from './billing/billing.module';
import { EventsModule } from './events/events.module';
import { SecurityModule } from './security/security.module';
import { FirewallMiddleware } from './security/firewall.middleware';
import { RateLimitGuard } from './security/rate-limit.guard';
import { AuthFailureInterceptor } from './security/auth-failure.interceptor';

import * as fs from 'fs';

const staticModuleOptions = fs.existsSync(join(process.cwd(), 'out'))
  ? [ServeStaticModule.forRoot({ rootPath: join(process.cwd(), 'out') })]
  : [];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        join(process.cwd(), '.env'),
        join(process.cwd(), '..', '.env'),
        join(__dirname, '..', '..', '.env'),
      ],
    }),
    TypeOrmModule.forRoot({
      type: (process.env.DATABASE_URL ? 'postgres' : 'sqlite') as any,
      url: process.env.DATABASE_URL,
      database: process.env.DATABASE_URL ? undefined : 'saas.sqlite',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV === 'production' ? false : true,
      ssl: process.env.DATABASE_URL
        ? { rejectUnauthorized: false }
        : false,
    }),
    UsersModule,
    PlansModule,
    LeadsModule,
    ForumModule,
    BotsModule,
    AnalyticsModule,
    NotificationsModule,
    ...staticModuleOptions,
    ScheduleModule.forRoot(),
    ChatModule,
    SettingsModule,
    BillingModule,
    EventsModule,
    SecurityModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuthFailureInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(FirewallMiddleware)
      .forRoutes({ path: '*path', method: RequestMethod.ALL });
  }
}
