import { Module, forwardRef } from '@nestjs/common';
import { SafepayService } from './safepay.service';
import { BillingController } from './billing.controller';
import { UsersModule } from '../users/users.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [forwardRef(() => UsersModule), EventsModule],
  controllers: [BillingController],
  providers: [SafepayService],
  exports: [SafepayService],
})
export class BillingModule {}
