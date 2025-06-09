import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order } from '../entities/orders.enity';
import { User } from '../entities/users.enity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User]),
    forwardRef(() => AuthModule), 
  ],
  providers: [OrdersService],
  controllers: [OrdersController],
  exports: [OrdersService], 
})
export class OrdersModule {}
