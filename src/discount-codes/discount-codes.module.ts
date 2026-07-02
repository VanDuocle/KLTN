import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscountCode } from 'src/entities/discount-code.entity';
import { UserDiscountCode } from 'src/entities/user-discount-code.entity';
import { User } from 'src/entities/users.enity';
import { DiscountCodesController } from './discount-codes.controller';
import { DiscountCodesService } from './discount-codes.service';

@Module({
  imports: [TypeOrmModule.forFeature([DiscountCode, UserDiscountCode, User])],
  controllers: [DiscountCodesController],
  providers: [DiscountCodesService],
  exports: [DiscountCodesService],
})
export class DiscountCodesModule {}
