import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserDiscountCode } from '../entities/user-discount-code.entity';
import { DiscountCode } from '../entities/discount-code.entity';
import { User } from '../entities/users.enity';
import { UserDiscountCodeController } from './user-discount-code.controller';
import { UserDiscountCodeService } from './user-discount-code.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserDiscountCode, DiscountCode, User])],
  controllers: [UserDiscountCodeController],
  providers: [UserDiscountCodeService],
   exports: [UserDiscountCodeService],
})
export class UserDiscountCodeModule {}
