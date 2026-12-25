import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { PlanGuardService } from '../common/plan-guard.service';
import { PlansModule } from '../plans/plans.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    forwardRef(() => PlansModule),
    EventsModule,
  ],
  providers: [UsersService, PlanGuardService],
  controllers: [UsersController],
  exports: [UsersService, PlanGuardService],
})
export class UsersModule {}
