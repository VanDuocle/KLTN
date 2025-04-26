import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order } from '../entities/orders.enity'; // Adjust the path to your Order entity
import { User } from '../entities/users.enity'; // Adjust the path to your User entity

@Module({
  imports: [TypeOrmModule.forFeature([Order, User])],
  providers: [OrdersService],
  controllers: [OrdersController],
})
export class OrdersModule {}
