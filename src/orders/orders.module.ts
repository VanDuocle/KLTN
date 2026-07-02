import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order } from '../entities/orders.enity';
import { User } from '../entities/users.enity';
import { AuthModule } from '../auth/auth.module';
import { PurchasedItemModule } from './purchased-item/purchased-item.module';
import { PurchasedItem } from 'src/entities/purchased-item.entity';
import { OrderGateway } from './order.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User, PurchasedItem]),
    forwardRef(() => AuthModule),
    PurchasedItemModule, 
  ],
  providers: [OrdersService, OrderGateway],
  controllers: [OrdersController],
  exports: [OrdersService], 
})
export class OrdersModule {}
