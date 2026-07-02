import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { OrderItemsService } from './order_items.service';
import { OrderItem } from '../entities/order_items.enity';
import { AddToCartDto } from 'src/auth/dto/add-to-cart.dto';

@Controller('order_items')
export class OrderItemsController {
  constructor(private readonly orderItemsService: OrderItemsService) {}

  @Get()
  findAll(): Promise<OrderItem[]> {
    return this.orderItemsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<OrderItem> {
    return this.orderItemsService.findOne(id);
  }

  @Post()
  create(@Body() data: Partial<OrderItem>): Promise<OrderItem> {
    return this.orderItemsService.create(data);
  }

  @Put(':id')
  update(
    @Param('id') id: number,
    @Body() data: Partial<OrderItem>,
  ): Promise<any> {
    return this.orderItemsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<any> {
    return this.orderItemsService.remove(id);
  }
  @Post('add-to-cart')
  addToCart(@Body() dto: AddToCartDto): Promise<OrderItem> {
    return this.orderItemsService.addToCart(dto);
  }
  // @Delete(':id')
  // async removeOrderItem(@Param('id') id: number) {
  //   return this.orderItemsService.remove(id);
  // }
  @Delete('user/:userId')
  removeAllByUser(@Param('userId') userId: number) {
    return this.orderItemsService.removeAllByUser(userId);
  }
}
